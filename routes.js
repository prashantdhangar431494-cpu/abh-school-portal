const express = require('express');
const { TABLES, DB_PATH, runAll, runQuery } = require('./db');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', database: 'sqlite', file: DB_PATH });
});

TABLES.forEach((resource) => {
  async function getAllRecords(req, res) {
    try {
      const rows = await runAll(`SELECT id, data FROM ${resource}`);
      const parsed = rows.map((r) => ({ id: r.id, ...JSON.parse(r.data) }));
      res.json(parsed);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  router.get(`/${resource}`, getAllRecords);
  router.get(`/${resource}/all`, getAllRecords);

  router.post(`/${resource}`, async (req, res) => {
    try {
      const id = String(req.body.id || Date.now());
      const payload = { ...req.body, id };
      await runQuery(
        `INSERT OR REPLACE INTO ${resource} (id, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)`,
        [id, JSON.stringify(payload)]
      );
      res.status(201).json(payload);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put(`/${resource}/:id`, async (req, res) => {
    try {
      const id = String(req.params.id);
      const existing = await runAll(`SELECT data FROM ${resource} WHERE id = ?`, [id]);
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Record not found' });
      }
      const merged = { ...JSON.parse(existing[0].data), ...req.body, id };
      await runQuery(
        `UPDATE ${resource} SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [JSON.stringify(merged), id]
      );
      res.json(merged);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.delete(`/${resource}/:id`, async (req, res) => {
    try {
      const id = String(req.params.id);
      await runQuery(`DELETE FROM ${resource} WHERE id = ?`, [id]);
      res.json({ deleted: true, id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

module.exports = router;