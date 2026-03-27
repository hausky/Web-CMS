import { Link, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Logo } from './Logo';
import { useData } from '../context/DataContext';

export function Navbar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { settings, pages } = useData();
  const headerSection = pages.layout?.sections.find((section) => section.type === 'site-header');
  const headerData = headerSection?.data || {};
  const headerBackground =
    typeof headerData.backgroundColor === 'string' ? headerData.backgroundColor.trim() : '';
  
  const isActive = (path: string) => location.pathname === path;

  const fallbackNavLinks = [
    { path: '/', label: 'Hjem', enabled: true },
    { path: '/nyheter', label: 'Nyheter', enabled: true },
    { path: '/kalender', label: 'Kalender', enabled: true },
    { path: '/media', label: 'Media', enabled: true },
    { path: '/om-oss', label: 'Om oss', enabled: true },
  ];

  const navLinks = (Array.isArray(headerData.links) ? headerData.links : fallbackNavLinks)
    .filter((link: any) => link?.enabled !== false)
    .map((link: any) => ({
      path: link?.path || '/',
      label: link?.label || 'Lenke',
    }));

  const siteName = headerData.siteName || settings?.siteName || 'Stange for Jesus';
  const siteSubtitle = headerData.siteSubtitle || settings?.siteSubtitle || 'Husmenighet';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (headerSection && headerSection.enabled === false) {
    return null;
  }

  return (
    <nav
      className="bg-card shadow-sm sticky top-0 z-50"
      style={headerBackground ? { backgroundColor: headerBackground } : undefined}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 md:gap-4 min-w-0">
            <Logo className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="text-lg sm:text-xl md:text-2xl font-semibold leading-tight text-foreground truncate">
                {siteName}
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground leading-tight truncate">
                {siteSubtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center gap-6 lg:gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors ${
                  isActive(link.path)
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-2 transition-colors ${
                  isActive(link.path)
                    ? 'text-primary'
                    : 'text-muted-foreground'
                }`}
                >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
