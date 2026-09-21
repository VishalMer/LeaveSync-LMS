import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MobileDrawer } from '../components/layout/MobileDrawer';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';

export function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-[260px] border-r border-slate-200 lg:block">
        <Sidebar role={user.role} />
      </aside>

      <MobileDrawer
        isOpen={isDrawerOpen}
        role={user.role}
        onClose={() => setIsDrawerOpen(false)}
      />

      <div className="lg:pl-[260px]">
        <Navbar
          user={user}
          pathname={location.pathname}
          onMenuClick={() => setIsDrawerOpen(true)}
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
