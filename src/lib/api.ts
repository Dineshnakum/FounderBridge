const API_URL = '';

export function getAuthToken(): string | null {
  return localStorage.getItem('fb_token');
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('fb_token', token);
  } else {
    localStorage.removeItem('fb_token');
  }
}

export function getSavedUser() {
  const raw = localStorage.getItem('fb_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setSavedUser(user: any) {
  if (user) {
    localStorage.setItem('fb_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('fb_user');
  }
}

async function request(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth
  register: (body: any) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/api/auth/me'),

  // Startups
  getStartups: (filters: { industry?: string; stage?: string; country?: string; search?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.industry) params.set('industry', filters.industry);
    if (filters.stage) params.set('stage', filters.stage);
    if (filters.country) params.set('country', filters.country);
    if (filters.search) params.set('search', filters.search);
    return request(`/api/startups?${params.toString()}`);
  },
  getStartup: (id: string) => request(`/api/startups/${id}`),
  createStartup: (body: any) => request('/api/startups', { method: 'POST', body: JSON.stringify(body) }),
  updateStartup: (id: string, body: any) => request(`/api/startups/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStartup: (id: string) => request(`/api/startups/${id}`, { method: 'DELETE' }),
  toggleSaveStartup: (id: string) => request(`/api/startups/${id}/toggle-save`, { method: 'POST' }),
  getSavedStartups: () => request('/api/startups/saved/list'),

  // Profiles
  getFounderProfile: () => request('/api/profiles/founder'),
  updateFounderProfile: (body: any) => request('/api/profiles/founder', { method: 'PUT', body: JSON.stringify(body) }),
  getInvestorProfile: () => request('/api/profiles/investor'),
  updateInvestorProfile: (body: any) => request('/api/profiles/investor', { method: 'PUT', body: JSON.stringify(body) }),

  // Chats & Messaging
  getChats: () => request('/api/chats'),
  createChat: (startupId: string) => request('/api/chats', { method: 'POST', body: JSON.stringify({ startupId }) }),
  getMessages: (chatId: string) => request(`/api/chats/${chatId}/messages`),
  sendMessage: (chatId: string, body: { content: string; fileUrl?: string; fileName?: string }) => 
    request(`/api/chats/${chatId}/messages`, { method: 'POST', body: JSON.stringify(body) }),

  // Document management
  addDocument: (startupId: string, body: { name: string; type: string; fileUrl: string }) => 
    request(`/api/startups/${startupId}/documents`, { method: 'POST', body: JSON.stringify(body) }),
  removeDocument: (startupId: string, docId: string) => 
    request(`/api/startups/${startupId}/documents/${docId}`, { method: 'DELETE' }),

  // Notifications
  getNotifications: () => request('/api/notifications'),
  markAsRead: (id: string) => request(`/api/notifications/${id}/read`, { method: 'POST' }),
  markAllAsRead: () => request('/api/notifications/read-all', { method: 'POST' }),

  // Stats
  getFounderStats: () => request('/api/stats/founder'),

  // Upload file simulation
  uploadFile: (fileName: string, fileType: string) => 
    request('/api/upload', { method: 'POST', body: JSON.stringify({ fileName, fileType }) }),

  // Super Admin APIs
  getAdminActivities: () => request('/api/admin/activities'),
  getAdminStats: () => request('/api/admin/stats'),
  getAdminUsers: () => request('/api/admin/users'),
  updateUserRole: (id: string, role: string) => request(`/api/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  deleteUserByAdmin: (id: string) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  getAdminChats: () => request('/api/admin/chats'),
  getAdminChatMessages: (chatId: string) => request(`/api/admin/chats/${chatId}/messages`),
  deleteStartupByAdmin: (id: string) => request(`/api/admin/startups/${id}`, { method: 'DELETE' })
};
