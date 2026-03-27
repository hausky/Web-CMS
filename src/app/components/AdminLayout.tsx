import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Video,
  Settings,
  ArrowLeft,
  LogOut,
  User,
  Users,
  LayoutGrid,
  Menu,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };
  
  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/pages', label: 'Sidebygger', icon: LayoutGrid },
    { path: '/admin/articles', label: 'Nyheter', icon: FileText },
    { path: '/admin/events', label: 'Kalender', icon: Calendar },
    { path: '/admin/media', label: 'Media', icon: Video },
    { path: '/admin/users', label: 'Brukere', icon: Users },
    { path: '/admin/settings', label: 'Innstillinger', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 sm:py-0 sm:h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-lg border border-border text-gray-700"
                aria-label={mobileNavOpen ? 'Lukk meny' : 'Åpne meny'}
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <h1 className="text-lg sm:text-xl font-semibold">Admin Panel</h1>
            </div>
            <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2 sm:gap-4">
              {user && (
                <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground max-w-[280px]">
                  <User className="w-4 h-4" />
                  <span className="truncate">{user.email}</span>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-gray-900 transition-colors text-sm"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logg ut</span>
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-gray-900 transition-colors text-sm"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden sm:inline">Tilbake til nettside</span>
              </Link>
            </div>
          </div>
        </div>
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-border px-4 py-3">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-primary text-primary-foreground'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <nav className="bg-card rounded-xl shadow-sm p-4 sticky top-24">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                      isActive(item.path)
                        ? 'bg-primary text-primary-foreground'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
