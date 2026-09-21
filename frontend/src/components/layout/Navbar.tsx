import { LogOut, Menu } from 'lucide-react';
import type { User } from '../../types';
import { PAGE_TITLES } from '../../utils/constants';
import { formatRoleLabel, getFirstName, getInitials } from '../../utils/format';
import { RoleBadge } from '../common/StatusBadge';

export interface NavbarProps {
  user: User;
  pathname: string;
  onMenuClick: () => void;
  onLogout: () => void;
}

export function Navbar({ user, pathname, onMenuClick, onLogout }: NavbarProps) {
  const pageTitle = PAGE_TITLES[pathname] ?? 'LeaveSync';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{pageTitle}</p>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            Welcome, {getFirstName(user.name)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{formatRoleLabel(user.role)}</p>
          </div>
          <RoleBadge role={user.role} />
        </div>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700"
          aria-hidden="true"
        >
          {getInitials(user.name)}
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
