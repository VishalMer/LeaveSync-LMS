import type { NavigationItem } from '../types';

export const APP_NAME = 'LeaveSync';

export const SESSION_STORAGE_KEY = 'leavesync.session.user';

export const DEMO_PASSWORD = 'LeaveSync@123';

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    iconName: 'LayoutDashboard',
    roles: ['EMPLOYEE', 'MANAGER', 'HR'],
  },
  {
    label: 'My Leaves',
    path: '/my-leaves',
    iconName: 'CalendarDays',
    roles: ['EMPLOYEE', 'MANAGER', 'HR'],
  },
  {
    label: 'Approvals',
    path: '/approvals',
    iconName: 'ClipboardCheck',
    roles: ['MANAGER', 'HR'],
  },
  {
    label: 'Company Log',
    path: '/company-log',
    iconName: 'Building2',
    roles: ['HR'],
  },
  {
    label: 'Directory',
    path: '/directory',
    iconName: 'Users',
    roles: ['EMPLOYEE', 'MANAGER', 'HR'],
  },
  {
    label: 'Holidays',
    path: '/holidays',
    iconName: 'Palmtree',
    roles: ['EMPLOYEE', 'MANAGER', 'HR'],
  },
];

export const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/my-leaves': 'My Leaves',
  '/approvals': 'Approvals',
  '/company-log': 'Company Log',
  '/directory': 'Employee Directory',
  '/holidays': 'Company Holidays',
};
