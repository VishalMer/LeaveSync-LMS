import type { LeaveBalance } from '../types';
import { api } from './api';

export interface UpdateBalancePayload {
  userId: string;
  leaveType: string;
  totalAllowance: number;
}

export const balanceService = {
  async getMyBalances(): Promise<{ data: LeaveBalance[] }> {
    return api.get('/balances/my-balance');
  },

  async getAllBalances(): Promise<{ data: LeaveBalance[] }> {
    return api.get('/balances/all');
  },

  async updateEmployeeBalance(payload: UpdateBalancePayload): Promise<{ message: string; data: LeaveBalance }> {
    return api.put('/balances/update', payload);
  },
};
