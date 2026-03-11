import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import env from './config/env.js';
import { initDb } from './db/database.js';
import requestLogger from './middleware/requestLogger.js';
import authRoutes from './routes/authRoutes.js';
import opsRoutes from './routes/opsRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { httpRequests } from './services/metrics.js';

initDb();

const app = express();
app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use(requestLogger);

app.use((req, res, next) => {
  res.on('finish', () => {
    httpRequests.inc({
      method: req.method,
      route: req.path,
      status: res.statusCode
    });
  });
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/', opsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
