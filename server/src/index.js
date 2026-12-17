import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { pool } from './db.js';
import { HttpError } from './utils.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import submissionRoutes from './routes/submissions.js';
import orderRoutes from './routes/orders.js';
import payoutRoutes from './routes/payouts.js';
import adminRoutes from './routes/admin.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: 'That record already exists.' });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(config.port, () => {
  console.log(`PartCycle API running on http://localhost:${config.port}`);
});
