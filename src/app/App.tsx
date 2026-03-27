import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType,
} from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdminLayout } from './components/AdminLayout';
import { PrivateRoute } from './components/PrivateRoute';

// Frontend pages
import { Home } from './pages/Home';
import { News } from './pages/News';
import { ArticleDetail } from './pages/ArticleDetail';
import { Events } from './pages/Events';
import { EventDetail } from './pages/EventDetail';
import { Media } from './pages/Media';
import { MediaDetail } from './pages/MediaDetail';
import { About } from './pages/About';
import { Login } from './pages/Login';
import { FirstSetup } from './pages/FirstSetup';

// Admin pages
import { AdminDashboard } from './pages/admin/Dashboard';
import { ArticlesList } from './pages/admin/ArticlesList';
import { ArticleEditor } from './pages/admin/ArticleEditor';
import { EventsList } from './pages/admin/EventsList';
import { EventEditor } from './pages/admin/EventEditor';
import { MediaList } from './pages/admin/MediaList';
import { MediaEditor } from './pages/admin/MediaEditor';
import { SiteSettings } from './pages/admin/SiteSettings';
import { UserManagement } from './pages/admin/UserManagement';
import { PageBuilder } from './pages/admin/PageBuilder';

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) {
      return;
    }

    if (navigationType === 'POP') {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash, navigationType]);

  return null;
}

function FrontendLayout({ children }: { children: React.ReactNode }) {
  const { loading, settings, pages } = useData();
  const hasInitialContent = Boolean(settings || pages.home || pages.about || pages.layout);

  if (loading && !hasInitialContent) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-secondary to-background flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-3xl text-primary">Your Website</p>
          <p className="text-muted-foreground mt-2">Laster nettsiden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <ScrollToTopOnRouteChange />
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/setup" element={<FirstSetup />} />

            {/* Frontend routes */}
            <Route
              path="/"
              element={
                <FrontendLayout>
                  <Home />
                </FrontendLayout>
              }
            />
            <Route
              path="/nyheter"
              element={
                <FrontendLayout>
                  <News />
                </FrontendLayout>
              }
            />
            <Route
              path="/nyheter/:id"
              element={
                <FrontendLayout>
                  <ArticleDetail />
                </FrontendLayout>
              }
            />
            <Route
              path="/kalender"
              element={
                <FrontendLayout>
                  <Events />
                </FrontendLayout>
              }
            />
            <Route
              path="/kalender/:id"
              element={
                <FrontendLayout>
                  <EventDetail />
                </FrontendLayout>
              }
            />
            <Route
              path="/media"
              element={
                <FrontendLayout>
                  <Media />
                </FrontendLayout>
              }
            />
            <Route
              path="/media/:id"
              element={
                <FrontendLayout>
                  <MediaDetail />
                </FrontendLayout>
              }
            />
            <Route
              path="/om-oss"
              element={
                <FrontendLayout>
                  <About />
                </FrontendLayout>
              }
            />

            {/* Admin routes - protected */}
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminLayout />
                </PrivateRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="pages" element={<PageBuilder />} />
              <Route path="articles" element={<ArticlesList />} />
              <Route path="articles/new" element={<ArticleEditor />} />
              <Route path="articles/:id" element={<ArticleEditor />} />
              <Route path="events" element={<EventsList />} />
              <Route path="events/new" element={<EventEditor />} />
              <Route path="events/:id" element={<EventEditor />} />
              <Route path="media" element={<MediaList />} />
              <Route path="media/new" element={<MediaEditor />} />
              <Route path="media/:id" element={<MediaEditor />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="settings" element={<SiteSettings />} />
            </Route>
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
