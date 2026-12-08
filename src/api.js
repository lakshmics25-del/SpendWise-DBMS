const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'spendwise_token';

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}, timeoutMs = 15000) {
  const token = getToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw new Error('Cannot connect to the SpendWise server. Make sure the backend is running.');
  }
  clearTimeout(timeoutId);

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  // Auth & Profile
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  completeOnboarding: (payload) => request('/auth/onboarding', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (payload) => request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Workspace & Analytics
  getBootstrap: () => request('/workspace/bootstrap'),
  getCategoryAnalytics: (categoryId) => request(`/workspace/analytics/category/${categoryId}`),
  markNotificationsRead: async () => {
    try {
      return await request('/workspace/notifications/read', { method: 'PATCH' });
    } catch {
      return await request('/workspace/notifications/read', { method: 'POST' });
    }
  },

  // Transactions
  getTransactions: () => request('/transactions'),
  createTransaction: (payload) => request('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) => request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),

  // Budgets, Goals, Accounts & Recurring
  upsertBudget: (payload) => request('/workspace/budgets', { method: 'POST', body: JSON.stringify(payload) }),
  createGoal: (payload) => request('/workspace/goals', { method: 'POST', body: JSON.stringify(payload) }),
  contributeGoal: (id, payload) =>
    request(`/workspace/goals/${id}/contribute`, { method: 'POST', body: JSON.stringify(payload) }),
  runRecurring: (id) => request(`/workspace/recurring/${id}/run`, { method: 'POST' }),
  createAccount: (payload) => request('/workspace/accounts', { method: 'POST', body: JSON.stringify(payload) }),

  // Penny AI Assistant & File Analyzer (30s timeout for AI generation)
  sendAiMessage: (message) =>
    request('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }, 30000),
  uploadExpenseFile: (file, importToLedger) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('importToLedger', String(importToLedger));
    return request('/ai/upload', { method: 'POST', body: formData }, 30000);
  },
};