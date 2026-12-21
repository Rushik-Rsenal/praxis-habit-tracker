const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

export const authApi = {
  register: (email, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

export const categoryApi = {
  getAll: () => request('/categories'),
  create: (name) =>
    request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  delete: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
};

export const habitApi = {
  getAll: () => request('/habits'),
  create: (categoryId, title) =>
    request('/habits', {
      method: 'POST',
      body: JSON.stringify({ categoryId, title }),
    }),
  toggle: (id, date) =>
    request(`/habits/${id}/toggle`, {
      method: 'POST',
      body: JSON.stringify(date ? { date } : {}),
    }),
  delete: (id) => request(`/habits/${id}`, { method: 'DELETE' }),
};

export const aiApi = {
  generatePlan: (goal) =>
    request('/ai/generate-plan', {
      method: 'POST',
      body: JSON.stringify({ goal }),
    }),
};