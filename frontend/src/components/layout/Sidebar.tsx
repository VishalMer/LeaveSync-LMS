import { NavLink } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import type { UserRole } from '../../types';
import { APP_NAME, NAVIGATION_ITEMS } from '../../utils/constants';
import { getNavIcon } from '../../utils/icons';
import { cn } from '../../utils/format';

export interface SidebarProps {
  role: UserRole;
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ role, isCollapsed = false, onNavigate }: SidebarProps) {
  const items = NAVIGATION_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-slate-200 transition-all duration-200',
          isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-5',
        )}
        title={isCollapsed ? APP_NAME : undefined}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </div>
        {!isCollapsed && (
          <div className="min-w-0 whitespace-nowrap">
            <p className="truncate text-sm font-semibold text-slate-900">{APP_NAME}</p>
            <p className="truncate text-xs text-slate-500">Leave management</p>
          </div>
        )}
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const Icon = getNavIcon(item.iconName);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              title={isCollapsed ? item.label : undefined}
              aria-label={item.label}
              className={({ isActive }) =>
                cn(
                  'flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  isCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'shrink-0 transition-colors',
                      isCollapsed ? 'h-5 w-5' : 'h-4 w-4',
                      isActive ? 'text-indigo-600' : 'text-slate-400',
                    )}
                    aria-hidden="true"
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
