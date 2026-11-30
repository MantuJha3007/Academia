import { create } from 'zustand';
import axios from 'axios';
import { AuthUser, Enrollment, Organization } from '@/types/user';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Deduplicates concurrent refresh calls (e.g. React StrictMode double mounts or parallel 401s)
// so refresh token rotation never collides.
let inFlightRefresh: Promise<string | null> | null = null;

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  organizations: Organization[];
  enrollments: Enrollment[];

  setAccessToken: (token: string | null) => void;
  fetchProfile: (tokenOverride?: string) => Promise<void>;
  loginWithToken: (accessToken: string) => Promise<void>;
  refreshSession: () => Promise<string | null>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false,
  organizations: [],
  enrollments: [],

  setAccessToken: (token) => set({ accessToken: token }),

  clearAuth: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitialized: true,
      organizations: [],
      enrollments: [],
    }),

  fetchProfile: async (tokenOverride) => {
    const token = tokenOverride ?? get().accessToken;
    if (!token) {
      set({
        user: null,
        isAuthenticated: false,
        isInitialized: true,
        organizations: [],
        enrollments: [],
      });
      return;
    }

    const res = await axios.get<{
      data: {
        user: AuthUser;
        organizations: Organization[];
        enrollments: Enrollment[];
      };
    }>(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    });

    const { user, organizations, enrollments } = res.data.data;
    set({
      user,
      accessToken: token,
      isAuthenticated: true,
      isInitialized: true,
      organizations: organizations || [],
      enrollments: enrollments || [],
    });
  },

  loginWithToken: async (accessToken) => {
    set({ accessToken });
    await get().fetchProfile(accessToken);
  },

  refreshSession: async () => {
    if (inFlightRefresh) {
      return inFlightRefresh;
    }

    inFlightRefresh = (async () => {
      try {
        const res = await axios.post<{ data: { accessToken: string } }>(
          `${BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );
        const newAccessToken = res.data.data.accessToken;
        set({ accessToken: newAccessToken });

        // Ensure profile is populated on first hydration
        if (!get().user) {
          await get().fetchProfile(newAccessToken);
        } else {
          set({ isAuthenticated: true, isInitialized: true });
        }

        return newAccessToken;
      } catch {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isInitialized: true,
          organizations: [],
          enrollments: [],
        });
        return null;
      } finally {
        inFlightRefresh = null;
      }
    })();

    return inFlightRefresh;
  },

  logout: async () => {
    try {
      await axios.post(`${BASE_URL}/auth/logout`, {}, { withCredentials: true });
    } catch {
      // ignore errors during logout
    } finally {
      get().clearAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  },

  logoutAll: async () => {
    try {
      const token = get().accessToken;
      await axios.post(
        `${BASE_URL}/auth/logout-all`,
        {},
        {
          withCredentials: true,
          ...(token && { headers: { Authorization: `Bearer ${token}` } }),
        }
      );
    } catch {
      // ignore errors during logout-all
    } finally {
      get().clearAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  },
}));
