import type { User, UserRole } from '../types';
import { api } from './api';

export interface CreateEmployeePayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  managerId?: string | null;
  isActive?: boolean;
}

export interface UpdateEmployeePayload {
  role?: UserRole;
  managerId?: string | null;
  isActive?: boolean;
}

export const employeeService = {
  async getEmployees(): Promise<{ data: User[] }> {
    return api.get<{ data: User[] }>('/employees');
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<{ message: string; data: User }> {
    return api.post<{ message: string; data: User }>('/employees', payload);
  },

  async updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<{ message: string; data: User }> {
    return api.put<{ message: string; data: User }>(`/employees/${id}`, payload);
  },
};
