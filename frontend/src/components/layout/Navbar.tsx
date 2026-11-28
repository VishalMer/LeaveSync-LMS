import { LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { User } from '../../types';
import { PAGE_TITLES } from '../../utils/constants';
import { getFirstName, getInitials } from '../../utils/format';
import { RoleBadge } from '../common/StatusBadge';

export interface NavbarProps {
  user: User;
  pathname: string;
  isSidebarOpen: boolean;
  onMenuClick: () => void;
  onToggleSidebar: () => void;
  onLogout: () => void;
}

export function Navbar({
  user,
  pathname,
  isSidebarOpen,
  onMenuClick,
  onToggleSidebar,
  onLogout,
}: NavbarProps) {
  const pageTitle = pathname.startsWith('/leaves/')
    ? 'Leave Details'
    : (PAGE_TITLES[pathname] ?? 'LeaveSync');

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={isSidebarOpen}
          title={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:inline-flex"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900">
            {pageTitle}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            Welcome back, <span className="font-medium text-slate-700">{getFirstName(user.name)}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/70 p-1 md:pr-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-xs font-semibold text-white shadow-sm ring-2 ring-white"
            aria-hidden="true"
          >
            {getInitials(user.name)}
          </div>
          <div className="hidden min-w-0 text-left md:block">
            <p className="truncate text-sm font-semibold leading-tight text-slate-900">
              {user.name}
            </p>
            <p className="truncate text-[11px] leading-tight text-slate-500">
              {user.email}
            </p>
          </div>
          <div className="hidden pl-1 md:block">
            <RoleBadge role={user.role} />
          </div>
        </div>

        <div className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true" />

        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
