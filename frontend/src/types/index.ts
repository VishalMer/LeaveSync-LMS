import type { ReactNode } from 'react';

export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'HR';

export type LeaveType = 'SICK' | 'CASUAL' | 'EARNED';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  managerId?: string | null | { _id: string; name: string; email: string };
  isActive?: boolean;
}

export interface Leave {
  _id: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
}

export interface PopulatedUserSummary {
  _id: string;
  name: string;
  email: string;
  role?: UserRole;
}

export interface LeaveRequest extends Leave {
  userId: string | PopulatedUserSummary;
  managerId?: string | PopulatedUserSummary | null;
  appliedAt: string;
  reviewedBy?: string | PopulatedUserSummary | null;
  reviewedAt?: string;
  reviewComment?: string;
  createdAt?: string;
  updatedAt?: string;
  employeeName?: string;
}

export interface LeaveRequestDetailResponse {
  data: LeaveRequest;
  meta: {
    workingDays: number;
    calendarDays: number;
    holidaysInRange: Holiday[];
    balance: LeaveBalance | null;
  };
}

export interface LeaveBalance {
  _id: string;
  userId: string | { _id: string; name: string; email: string };
  leaveType: LeaveType;
  totalAllowance: number;
  used: number;
  available: number;
}

export interface Holiday {
  _id: string;
  name: string;
  date: string;
  type: 'NATIONAL' | 'COMPANY' | 'OPTIONAL';
}

export interface NavigationItem {
  label: string;
  path: string;
  iconName: 'LayoutDashboard' | 'CalendarDays' | 'ClipboardCheck' | 'Building2' | 'Palmtree' | 'Users';
  roles: UserRole[];
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  user: User;
}

export interface TableColumn<T> {
  id: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface TableData<T> {
  rows: T[];
  total?: number;
}
