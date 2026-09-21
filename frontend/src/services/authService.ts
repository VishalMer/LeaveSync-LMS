import type { LoginPayload, User } from '../types';
import { api } from './api';

export const authService = {
  async login(payload: LoginPayload): Promise<User> {
    return api.post<User>('/auth/login', payload);
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      return await api.get<User>('/auth/me');
    } catch {
      return null;
    }
  },
};
