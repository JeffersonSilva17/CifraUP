import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

type RouterState = {
  pathname: string;
  search: string;
};

type NavigateOptions = {
  replace?: boolean;
};

type RouterContextValue = {
  location: RouterState;
  navigate: (to: string, options?: NavigateOptions) => void;
};

const RouterContext = createContext<RouterContextValue | null>(null);

function readLocation(): RouterState {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search,
  };
}

export function RouterProvider({ children }: PropsWithChildren) {
  const [location, setLocation] = useState<RouterState>(() => readLocation());

  useEffect(() => {
    const handlePopState = () => {
      setLocation(readLocation());
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const url = new URL(to, window.location.origin);

    if (options?.replace) {
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    } else {
      window.history.pushState(null, '', `${url.pathname}${url.search}`);
    }

    setLocation({
      pathname: url.pathname,
      search: url.search,
    });
  }, []);

  return (
    <RouterContext.Provider value={{ location, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);

  if (!context) {
    throw new Error('useRouter must be used within RouterProvider');
  }

  return context;
}
