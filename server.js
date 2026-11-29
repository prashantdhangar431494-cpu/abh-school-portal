const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`School backend running on http://localhost:${PORT}`);
});