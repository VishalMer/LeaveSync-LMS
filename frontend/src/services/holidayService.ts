import type { Holiday } from '../types';
import { api } from './api';

export const holidayService = {
  async getHolidays(): Promise<{ data: Holiday[] }> {
    return api.get<{ data: Holiday[] }>('/holidays');
  },
  
  async createHoliday(payload: { name: string; date: string; type: string }): Promise<{ data: Holiday }> {
    return api.post<{ data: Holiday }>('/holidays', payload);
  },
  
  async deleteHoliday(id: string): Promise<void> {
    return api.del<void>(`/holidays/${id}`);
  }
};
