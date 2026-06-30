import { create } from 'zustand';
import api from '../lib/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isCheckingAuth: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (userData: any) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const userInfo = localStorage.getItem('userInfo');
  let initialUser = null;
  try {
    initialUser = userInfo ? JSON.parse(userInfo) : null;
  } catch (e) {
    localStorage.removeItem('userInfo');
  }

  return {
    user: initialUser,
    isCheckingAuth: initialUser ? true : false,
    isLoading: false,
    setUser: (user) => {
      set({ user });
      if (user) {
        localStorage.setItem('userInfo', JSON.stringify(user));
      } else {
        localStorage.removeItem('userInfo');
      }
    },
    login: async (userData) => {
      set({ isLoading: true });
      try {
        const { data } = await api.post('/auth/login', userData);
        set({ user: data, isLoading: false });
        localStorage.setItem('userInfo', JSON.stringify(data));
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },
    register: async (userData) => {
      set({ isLoading: true });
      try {
        const { data } = await api.post('/auth/register', userData);
        set({ user: data, isLoading: false });
        localStorage.setItem('userInfo', JSON.stringify(data));
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },
    logout: () => {
      set({ user: null, isCheckingAuth: false });
      localStorage.removeItem('userInfo');
    },
    checkAuth: async () => {
      try {
        const user = get().user;
        if (!user || !user.token) {
          set({ isCheckingAuth: false });
          return;
        }
        const { data } = await api.get('/auth/me');
        const updatedUser = { ...data, token: user.token };
        set({ user: updatedUser, isCheckingAuth: false });
        localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      } catch (error) {
        set({ user: null, isCheckingAuth: false });
        localStorage.removeItem('userInfo');
      }
    }
  };
});
