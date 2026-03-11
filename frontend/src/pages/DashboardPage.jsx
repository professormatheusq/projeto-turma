import { useEffect, useState } from 'react';
import { request } from '../api/client';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', projectId: '' });
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [projectsData, tasksData] = await Promise.all([
        request('/api/projects'),
        request('/api/tasks')
      ]);
      setProjects(projectsData);
      setTasks(tasksData);
      if (projectsData[0] && !newTask.projectId) {
        setNewTask((prev) => ({ ...prev, projectId: projectsData[0].id }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: newTask.title,
          projectId: Number(newTask.projectId)
        })
      });
      setNewTask((prev) => ({ ...prev, title: '' }));
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await request(`/api/tasks/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="layout">
      <header>
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Role: {user.role}</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="card">
        <h3>Projects</h3>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>{project.name} — Owner: {project.owner_name}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Create Task</h3>
        <form onSubmit={createTask}>
          <label>Title</label>
          <input
            value={newTask.title}
            onChange={(e) => setNewTask((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
          <label>Project</label>
          <select
            value={newTask.projectId}
            onChange={(e) => setNewTask((prev) => ({ ...prev, projectId: e.target.value }))}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <button type="submit">Add Task</button>
        </form>
      </section>

      <section className="card">
        <h3>Tasks</h3>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Project</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.project_name}</td>
                <td>{task.status}</td>
                <td>
                  <select
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value)}
                  >
                    <option value="todo">todo</option>
                    <option value="in_progress">in_progress</option>
                    <option value="done">done</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
