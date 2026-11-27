import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MobileDrawer } from '../components/layout/MobileDrawer';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';
import { cn } from '../utils/format';

export function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-20 hidden border-r border-slate-200 bg-white transition-[width] duration-200 ease-in-out lg:block',
          isSidebarOpen ? 'w-[260px]' : 'w-[72px]',
        )}
      >
        <Sidebar role={user.role} isCollapsed={!isSidebarOpen} />
      </aside>

      <MobileDrawer
        isOpen={isDrawerOpen}
        role={user.role}
        onClose={() => setIsDrawerOpen(false)}
      />

      <div
        className={cn(
          'transition-[padding] duration-200 ease-in-out',
          isSidebarOpen ? 'lg:pl-[260px]' : 'lg:pl-[72px]',
        )}
      >
        <Navbar
          user={user}
          pathname={location.pathname}
          isSidebarOpen={isSidebarOpen}
          onMenuClick={() => setIsDrawerOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onLogout={() => {
            void handleLogout();
          }}
        />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
