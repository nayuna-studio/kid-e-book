import React, { createContext, useContext, useState, useEffect } from 'react';

interface RouterContextType {
  pathname: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    // Listen to custom pushstate events
    const handlePushState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('pushstate-changed', handlePushState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('pushstate-changed', handlePushState);
    };
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    window.dispatchEvent(new Event('pushstate-changed'));
  };

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRoute() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRoute must be used within a RouterProvider');
  }

  // Simple matcher for path variables, e.g. /book/:bookId or /checkout/:bookId or /admin/books/:bookId
  const matchRoute = (pattern: string) => {
    const currentParts = context.pathname.split('/').filter(Boolean);
    const patternParts = pattern.split('/').filter(Boolean);

    if (currentParts.length !== patternParts.length) {
      return null;
    }

    const params: Record<string, string> = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        const paramName = patternParts[i].slice(1);
        params[paramName] = currentParts[i];
      } else if (patternParts[i] !== currentParts[i]) {
        return null;
      }
    }
    return params;
  };

  const searchParams = Object.fromEntries(new URLSearchParams(window.location.search));

  return {
    pathname: context.pathname,
    navigate: context.navigate,
    matchRoute,
    searchParams,
  };
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  children?: React.ReactNode;
  className?: string;
}

export function Link({ to, children, ...props }: LinkProps) {
  const { navigate } = useRoute();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navigate(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
