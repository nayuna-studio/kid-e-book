import React from 'react';
import { RouterProvider, useRoute } from './components/Router';
import { Homepage } from './components/Homepage';
import { CreateWizard } from './components/CreateWizard';
import { BookPreview } from './components/BookPreview';
import { Checkout } from './components/Checkout';
import { SuccessPage } from './components/SuccessPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { Terms } from './components/Terms';
import { Privacy } from './components/Privacy';

function AppContent() {
  const { pathname, matchRoute } = useRoute();

  // Route matching
  if (pathname === '/') {
    return <Homepage />;
  }
  if (pathname === '/create') {
    return <CreateWizard />;
  }
  if (pathname === '/success') {
    return <SuccessPage />;
  }
  if (pathname === '/terms') {
    return <Terms />;
  }
  if (pathname === '/privacy') {
    return <Privacy />;
  }
  
  // Dynamic Route patterns matching
  if (matchRoute('/book/:bookId')) {
    return <BookPreview />;
  }
  if (matchRoute('/checkout/:bookId')) {
    return <Checkout />;
  }
  if (pathname === '/admin/login') {
    return <AdminLogin />;
  }
  if (pathname.startsWith('/admin')) {
    return <AdminDashboard />;
  }

  // Fallback default
  return <Homepage />;
}

export default function App() {
  return (
    <RouterProvider>
      <AppContent />
    </RouterProvider>
  );
}
