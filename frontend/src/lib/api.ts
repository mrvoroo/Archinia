const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const authApi = {
  login: (email: string, password: string) =>
    api<{ accessToken: string; user: { id: string; email: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string, username?: string) =>
    api<{ accessToken: string; user: { id: string; email: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, username }),
    }),
};

export const usersApi = {
  me: () => api<{ id: string; email: string; username: string | null }>('/users/me'),
};

export const profilesApi = {
  getMe: () => api<Record<string, unknown>>('/profiles/me'),
  updateMe: (data: Record<string, unknown>) =>
    api<Record<string, unknown>>('/profiles/me', { method: 'PUT', body: JSON.stringify(data) }),
};

export const projectsApi = {
  list: () => api<Record<string, unknown>[]>('/projects'),
  get: (id: string) => api<Record<string, unknown>>(`/projects/${id}`),
  create: (data: Record<string, unknown>) =>
    api<Record<string, unknown>>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    api<Record<string, unknown>>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    api<void>(`/projects/${id}`, { method: 'DELETE' }),
  addImage: (projectId: string, data: { url: string; caption?: string; isCover?: boolean }) =>
    api<Record<string, unknown>>(`/projects/${projectId}/images`, { method: 'POST', body: JSON.stringify(data) }),
};

export function getPublicPortfolio(username: string) {
  return fetch(`${API_URL}/public/portfolio/${username}`).then((r) => r.json());
}
