import type { User } from '../types';
import { api } from './api';

export const employeeService = {
  async getEmployees(): Promise<{ data: User[] }> {
    return api.get<{ data: User[] }>('/employees');
  },
  
  async updateEmployee(id: string, payload: { role?: string; managerId?: string | null; isActive?: boolean }): Promise<{ data: User }> {
    return api.put<{ data: User }>(`/employees/${id}`, payload);
  }
};
