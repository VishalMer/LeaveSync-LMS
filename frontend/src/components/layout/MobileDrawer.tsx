import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { UserRole } from '../../types';
import { Sidebar } from './Sidebar';

export interface MobileDrawerProps {
  isOpen: boolean;
  role: UserRole;
  onClose: () => void;
}

export function MobileDrawer({ isOpen, role, onClose }: MobileDrawerProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-40 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        aria-label="Close navigation overlay"
        onClick={onClose}
      />
      <aside className="relative h-full w-[280px] max-w-[85vw] border-r border-slate-200 bg-white shadow-lg">
        <Sidebar role={role} onNavigate={onClose} />
      </aside>
    </div>,
    document.body,
  );
}
