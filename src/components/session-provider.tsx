'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getCookie } from 'cookies-next';
import { jwtDecode } from 'jwt-decode';

interface SessionContextType {
  user: DecodedIdToken | null;
  loading: boolean;
}

const SessionContext = createContext<SessionContextType>({
  user: null,
  loading: true,
});

export const useSession = () => useContext(SessionContext);

export function SessionProvider({
  children,
  session: initialSession,
}: {
  children: React.ReactNode;
  session: string | null;
}) {
  const [user, setUser] = useState<DecodedIdToken | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const sessionCookie = getCookie('session');
      if (sessionCookie) {
        const decodedToken = jwtDecode<DecodedIdToken>(sessionCookie as string);
        setUser(decodedToken);
      } else if (initialSession) {
        const decodedToken = jwtDecode<DecodedIdToken>(initialSession);
        setUser(decodedToken);
      } else {
        setUser(null);
      }
    } catch (e) {
      console.error('Invalid session cookie:', e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [initialSession]);

  return (
    <SessionContext.Provider value={{ user, loading }}>
      {children}
    </SessionContext.Provider>
  );
}
