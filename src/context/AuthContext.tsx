import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PlayerPublic } from '@shared/types';
import { apiFetch } from '@/lib/api';

interface AuthContextValue {
  player: PlayerPublic | null;
  loading: boolean;
  refreshPlayer: () => Promise<void>;
  setPlayer: (p: PlayerPublic | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  player: null,
  loading: true,
  refreshPlayer: async () => {},
  setPlayer: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<PlayerPublic | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshPlayer = useCallback(async () => {
    try {
      const data = await apiFetch<{ player: PlayerPublic }>('/api/auth/me', {}, 0);
      setPlayer(data.player);
    } catch {
      setPlayer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPlayer();
  }, [refreshPlayer]);

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }, 0).catch(() => {});
    setPlayer(null);
  }, []);

  return (
    <AuthContext.Provider value={{ player, loading, refreshPlayer, setPlayer, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
