import { Router } from 'express';
import db from '../db/database.js';
import { getMetrics } from '../services/metrics.js';

const startTime = Date.now();
const router = Router();

router.get('/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    return res.json({
      status: 'ok',
      uptimeSec: Math.round((Date.now() - startTime) / 1000),
      db: 'up'
    });
  } catch {
    return res.status(500).json({ status: 'error', db: 'down' });
  }
});

router.get('/metrics', async (_req, res) => {
  res.set('Content-Type', 'text/plain; version=0.0.4');
  res.send(await getMetrics());
});

export default router;
