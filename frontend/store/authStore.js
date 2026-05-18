import { create } from 'zustand';
import { authApi } from '@/lib/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  init: async () => {
    const token = localStorage.getItem('taskflow_token');
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const { user } = await authApi.me();
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('taskflow_token');
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    const { token, user } = await authApi.login({ email, password });
    localStorage.setItem('taskflow_token', token);
    set({ user, token, isAuthenticated: true });
    return user;
  },

  register: async (username, email, password) => {
    const { token, user } = await authApi.register({ username, email, password });
    localStorage.setItem('taskflow_token', token);
    set({ user, token, isAuthenticated: true });
    return user;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {}
    localStorage.removeItem('taskflow_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (updates) => {
    set((state) => ({ user: { ...state.user, ...updates } }));
  },
}));

export default useAuthStore;