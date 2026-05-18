const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('taskflow_token');
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'API error');
  }

  return data;
}

// Auth
export const authApi = {
  register: (body) => apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),
  me: () => apiFetch('/api/auth/me'),
};

// Users
export const usersApi = {
  search: (q) => apiFetch(`/api/users/search?q=${encodeURIComponent(q)}`),
  getById: (id) => apiFetch(`/api/users/${id}`),
  updateProfile: (body) => apiFetch('/api/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => apiFetch('/api/users/password', { method: 'PUT', body: JSON.stringify(body) }),
};

// Projects
export const projectsApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiFetch(`/api/projects${q ? `?${q}` : ''}`);
  },
  getById: (id) => apiFetch(`/api/projects/${id}`),
  create: (body) => apiFetch('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiFetch(`/api/projects/${id}`, { method: 'DELETE' }),
  addMember: (id, userId) => apiFetch(`/api/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ userId }) }),
  removeMember: (id, userId) => apiFetch(`/api/projects/${id}/members/${userId}`, { method: 'DELETE' }),
};

// Tasks
export const tasksApi = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return apiFetch(`/api/tasks?${q}`);
  },
  getById: (id) => apiFetch(`/api/tasks/${id}`),
  create: (body) => apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiFetch(`/api/tasks/${id}`, { method: 'DELETE' }),
};

// Comments
export const commentsApi = {
  getByTask: (taskId) => apiFetch(`/api/comments?taskId=${taskId}`),
  create: (body) => apiFetch('/api/comments', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/comments/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiFetch(`/api/comments/${id}`, { method: 'DELETE' }),
};

// Tags
export const tagsApi = {
  getByProject: (projectId) => apiFetch(`/api/tags?projectId=${projectId}`),
  create: (body) => apiFetch('/api/tags', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiFetch(`/api/tags/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiFetch(`/api/tags/${id}`, { method: 'DELETE' }),
};
