const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, opts = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) throw new Error((data && data.message) || 'Request failed');
  return data;
}

export const auth = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  search: (q) => request(`/auth/search?q=${encodeURIComponent(q)}`),
};

export const projects = {
  list: () => request('/projects'),
  get: (id) => request(`/projects/${id}`),
  create: (body) => request('/projects', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  addMember: (id, userId) => request(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ userId }) }),
  removeMember: (id, userId) => request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
};

export const tasks = {
  list: (projectId) => request(`/tasks/project/${projectId}`),
  get: (id) => request(`/tasks/${id}`),
  create: (projectId, body) => request(`/tasks/project/${projectId}`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};

export const comments = {
  list: (taskId) => request(`/comments/task/${taskId}`),
  create: (taskId, content) => request(`/comments/task/${taskId}`, { method: 'POST', body: JSON.stringify({ content }) }),
  delete: (id) => request(`/comments/${id}`, { method: 'DELETE' }),
};

export const notifications = {
  list: () => request('/notifications'),
  markRead: (ids) => request('/notifications/read', { method: 'PUT', body: JSON.stringify({ ids }) }),
  markAllRead: () => request('/notifications/read-all', { method: 'PUT' }),
};
