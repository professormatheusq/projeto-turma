import { Router } from 'express';
import db from '../db/database.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', (_req, res) => {
  const projects = db.prepare(`
    SELECT p.*, u.name AS owner_name
    FROM projects p
    INNER JOIN users u ON u.id = p.owner_id
    ORDER BY p.created_at DESC
  `).all();

  return res.json(projects);
});

router.post('/', requireAdmin, (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  const result = db.prepare(
    'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)'
  ).run(name, description || '', req.user.id);

  return res.status(201).json({ id: result.lastInsertRowid, name, description });
});

export default router;
