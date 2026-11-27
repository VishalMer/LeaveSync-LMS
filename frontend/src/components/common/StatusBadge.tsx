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
  className?: string;
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const variant = role === 'HR' ? 'blue' : role === 'MANAGER' ? 'indigo' : 'neutral';
  const ringClass =
    role === 'HR'
      ? 'ring-blue-200/80'
      : role === 'MANAGER'
        ? 'ring-indigo-200/80'
        : 'ring-slate-200/80';

  return (
    <Badge
      variant={variant}
      className={`rounded-full px-2.5 py-0.5 ring-1 ring-inset ${ringClass}${className ? ` ${className}` : ''}`}
    >
      {formatRoleLabel(role)}
    </Badge>
  );
}
