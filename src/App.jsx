import React, { useCallback, useEffect, useState } from 'react';
import ViewerPage from './pages/ViewerPage';
import AdminPage from './pages/AdminPage';

function resolveRoute() {
  if (typeof window === 'undefined') return '/';
  const { pathname, hash } = window.location;
  if (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    hash === '#/admin' ||
    hash === '#admin'
  ) {
    return '/admin';
  }
  return '/';
}

export default function App() {
  const [route, setRoute] = useState(resolveRoute);

  const navigate = useCallback((targetPath) => {
    const normalized = targetPath === '/admin' ? '/admin' : '/';
    if (window.location.pathname !== normalized || window.location.hash) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  if (route === '/admin') {
    return (
      <AdminPage
        onNavigateViewer={() => navigate('/')}
        onNavigateHome={() => navigate('/')}
        onNavigate={navigate}
      />
    );
  }

  return (
    <ViewerPage
      onNavigateAdmin={() => navigate('/admin')}
      onNavigate={navigate}
    />
  );
}
