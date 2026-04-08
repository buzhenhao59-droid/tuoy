import { create } from 'zustand';
import { apiFetchJson } from './api-client';

export type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

export interface MeUser {
  id: string;
  email: string;
  display_name: string;
  roles: string[];
  status?: string;
  created_at: string;
  updated_at?: string;
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token: string;
  user?: MeUser;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  me: MeUser | null;
  status: AuthStatus;
  error: string | null;
  isInitialized: boolean;

  login: (email: string, password: string) => Promise<void>;
  refresh: () => Promise<void>;
  loadMe: () => Promise<void>;
  logout: () => void;
  initialize: () => void;
}

const STORAGE_KEY = 'auth_data';

function loadFromStorage(): { accessToken: string | null; refreshToken: string | null; me: MeUser | null } {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null, me: null };
  }
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        accessToken: parsed.accessToken || null,
        refreshToken: parsed.refreshToken || null,
        me: parsed.me || null,
      };
    }
  } catch (e) {
    console.error('Failed to load auth from storage:', e);
  }
  return { accessToken: null, refreshToken: null, me: null };
}

function saveToStorage(accessToken: string | null, refreshToken: string | null, me: MeUser | null) {
  if (typeof window === 'undefined') return;
  try {
    if (accessToken && refreshToken) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, refreshToken, me }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (e) {
    console.error('Failed to save auth to storage:', e);
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  refreshToken: null,
  me: null,
  status: 'idle',
  error: null,
  isInitialized: false,

  initialize: () => {
    const { accessToken, refreshToken, me } = loadFromStorage();
    set({
      accessToken,
      refreshToken,
      me,
      isInitialized: true,
      status: accessToken ? 'success' : 'idle',
    });
  },

  login: async (email, password) => {
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<AuthTokenResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    saveToStorage(data.access_token, data.refresh_token, data.user || null);

    set({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      me: data.user || null,
      status: 'success',
    });
  },

  refresh: async () => {
    const { refreshToken } = get();
    if (!refreshToken) {
      set({ status: 'error', error: 'No refresh token' });
      return;
    }
    set({ status: 'loading', error: null });
    const data = await apiFetchJson<AuthTokenResponse>('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken },
    });

    saveToStorage(data.access_token, data.refresh_token, data.user || get().me);

    set({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      me: data.user || get().me,
      status: 'success',
    });
  },

  loadMe: async () => {
    const { accessToken } = get();
    if (!accessToken) {
      set({ status: 'error', error: 'No access token' });
      return;
    }
    set({ status: 'loading', error: null });
    const me = await apiFetchJson<MeUser>('/auth/me', {
      method: 'GET',
      token: accessToken,
    });
    
    const { refreshToken, accessToken: token } = get();
    saveToStorage(token, refreshToken, me);
    
    set({ me, status: 'success' });
  },

  logout: () => {
    saveToStorage(null, null, null);
    set({ accessToken: null, refreshToken: null, me: null, status: 'idle', error: null });
  },
}));

