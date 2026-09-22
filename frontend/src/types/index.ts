import type { ReactNode } from 'react';

export type UserRole = 'EMPLOYEE' | 'MANAGER' | 'HR';

export type LeaveType = 'SICK' | 'CASUAL' | 'EARNED';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  managerId?: string;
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

export interface LeaveRequest extends Leave {
  userId: string | { _id: string; name: string; email: string };
  managerId?: string;
  appliedAt: string;
  employeeName?: string;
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
