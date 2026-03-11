import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
router.use(requireAuth);

function writeAudit(actorId, action, entityType, entityId, metadata = {}) {
  db.prepare(
    'INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata) VALUES (?, ?, ?, ?, ?)'
  ).run(actorId, action, entityType, entityId, JSON.stringify(metadata));
}

router.get('/', (req, res) => {
  const whereClause = req.user.role === 'admin'
    ? '1=1'
    : '(t.assignee_id = ? OR t.created_by = ?)';

  const stmt = db.prepare(`
    SELECT t.*, p.name AS project_name, u.name AS assignee_name
    FROM tasks t
    INNER JOIN projects p ON p.id = t.project_id
    LEFT JOIN users u ON u.id = t.assignee_id
    WHERE ${whereClause}
    ORDER BY t.updated_at DESC
  `);

  const tasks = req.user.role === 'admin'
    ? stmt.all()
    : stmt.all(req.user.id, req.user.id);

  return res.json(tasks);
});

router.post('/', (req, res) => {
  const { title, details, projectId, assigneeId } = req.body;
  if (!title || !projectId) {
    return res.status(400).json({ error: 'title and projectId are required' });
  }

  const result = db.prepare(`
    INSERT INTO tasks (title, details, project_id, assignee_id, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(title, details || '', projectId, assigneeId || null, req.user.id);

  writeAudit(req.user.id, 'TASK_CREATED', 'task', result.lastInsertRowid, { title });
  return res.status(201).json({ id: result.lastInsertRowid });
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const valid = ['todo', 'in_progress', 'done'];

  if (!valid.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const result = db.prepare(
    'UPDATE tasks SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(status, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Task not found' });
  }

  writeAudit(req.user.id, 'TASK_STATUS_CHANGED', 'task', Number(req.params.id), { status });
  return res.json({ updated: true });
});

export default router;
