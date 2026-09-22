import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Palmtree,
  Users
} from 'lucide-react';
import type { NavigationItem } from '../types';

const ICONS: Record<NavigationItem['iconName'], LucideIcon> = {
  LayoutDashboard,
  CalendarDays,
  ClipboardCheck,
  Building2,
  Palmtree,
  Users
};

export function getNavIcon(iconName: NavigationItem['iconName']): LucideIcon {
  return ICONS[iconName];
}
