import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
} from 'lucide-react';
import type { NavigationItem } from '../types';

const ICONS: Record<NavigationItem['iconName'], LucideIcon> = {
  LayoutDashboard,
  CalendarDays,
  ClipboardCheck,
  Building2,
};

export function getNavIcon(iconName: NavigationItem['iconName']): LucideIcon {
  return ICONS[iconName];
}
