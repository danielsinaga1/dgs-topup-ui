import { api } from './apiClient';

export interface User {
  id: number;
  username: string;
  email: string;
  roles: string[];
}

export const authService = {
  me: () => api.get<{user: User | null; setupAvailable: boolean}>('/api/v1/auth/me'),
  login: (username: string, password: string, remember = false, setupKey?: string) =>
    api.post<User>(setupKey ? '/api/v1/auth/setup' : '/api/v1/auth/login',
      { username, password, remember, setupKey }),
  logout: () => api.post<void>('/api/v1/auth/logout', {}),
};
