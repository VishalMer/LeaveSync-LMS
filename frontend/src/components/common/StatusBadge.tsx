import type { LeaveStatus, UserRole } from '../../types';
import { formatRoleLabel } from '../../utils/format';
import { Badge } from './Badge';

export interface StatusBadgeProps {
  status: LeaveStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'APPROVED') {
    return <Badge variant="green">Approved</Badge>;
  }
  if (status === 'REJECTED') {
    return <Badge variant="red">Rejected</Badge>;
  }
  return <Badge variant="amber">Pending</Badge>;
}

export interface RoleBadgeProps {
  role: UserRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const variant = role === 'HR' ? 'blue' : role === 'MANAGER' ? 'indigo' : 'neutral';
  return <Badge variant={variant}>{formatRoleLabel(role)}</Badge>;
}
