'use client';

import { ReactNode, useEffect, useMemo } from 'react';
import { Provider } from 'react-redux';
import { makeStore, type AppStore } from './store';
import { setToken, TOKEN_STORAGE_KEY } from './auth/authSlice';

interface ProvidersProps {
  children: ReactNode;
}

const Providers = ({ children }: ProvidersProps) => {
  const store = useMemo<AppStore>(() => makeStore(), []);

  useEffect(() => {
    const storedToken = (() => {
      if (typeof window === 'undefined') {
        return null;
      }
      try {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
      } catch {
        return null;
      }
    })();

    if (storedToken) {
      store.dispatch(setToken(storedToken));
    }

    const unsubscribe = store.subscribe(() => {
      const { token } = store.getState().auth;
      if (typeof window === 'undefined') return;
      try {
        if (token) {
          localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      } catch {
        // Silent fallback on storage errors.
      }
    });

    return () => {
      unsubscribe();
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
};

export default Providers;

