import type { LeaveRequest, LeaveRequestDetailResponse } from '../types';
import { api } from './api';

export interface ApplyLeavePayload {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export const leaveService = {
  async applyLeave(payload: ApplyLeavePayload): Promise<{ message: string; data: LeaveRequest }> {
    return api.post('/leaves/apply', payload);
  },

  async getMyLeaves(): Promise<{ data: LeaveRequest[] }> {
    return api.get('/leaves/my-requests');
  },

  async getLeaveById(id: string): Promise<LeaveRequestDetailResponse> {
    return api.get(`/leaves/${id}`);
  },

  async getApprovals(): Promise<{ data: LeaveRequest[] }> {
    return api.get('/leaves/approvals');
  },

  async updateLeaveStatus(
    id: string,
    status: 'APPROVED' | 'REJECTED',
    reviewComment?: string,
  ): Promise<{ message: string; data: LeaveRequest }> {
    return api.put(`/leaves/${id}/status`, {
      status,
      ...(reviewComment?.trim() ? { reviewComment: reviewComment.trim() } : {}),
    });
  },

  async getAllCompanyLeaves(): Promise<{ data: LeaveRequest[] }> {
    return api.get('/leaves/all');
  },

  async cancelLeave(id: string): Promise<{ message: string }> {
    return api.del(`/leaves/${id}/cancel`);
  },
};
