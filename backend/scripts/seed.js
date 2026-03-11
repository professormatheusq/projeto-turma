import db, { initDb } from '../src/db/database.js';
import { hashPassword } from '../src/services/auth.js';

initDb();

async function seed() {
  const adminPassword = await hashPassword('Admin123!');
  const studentPassword = await hashPassword('Student123!');

  db.prepare('DELETE FROM audit_logs').run();
  db.prepare('DELETE FROM tasks').run();
  db.prepare('DELETE FROM projects').run();
  db.prepare('DELETE FROM users').run();

  const admin = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run('Admin User', 'admin@example.com', adminPassword, 'admin');

  const student = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run('Student One', 'student@example.com', studentPassword, 'student');

  const project = db.prepare(
    'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)'
  ).run('Deployment Training Project', 'Practice CI/CD and operations workflows', admin.lastInsertRowid);

  db.prepare(
    `INSERT INTO tasks (title, details, status, project_id, assignee_id, created_by)
    VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    'Create first deployment checklist',
    'Document all deployment steps and rollback plan',
    'in_progress',
    project.lastInsertRowid,
    student.lastInsertRowid,
    admin.lastInsertRowid
  );

  console.log('Seed complete.');
  console.log('Admin login: admin@example.com / Admin123!');
  console.log('Student login: student@example.com / Student123!');
}

seed();
