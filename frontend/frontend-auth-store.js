import { create } from 'zustand';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,

  // Add token to all requests
  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    }
    set({ token });
  },

  // Check existing auth
  checkAuth: () => {
    const token = localStorage.getItem('token');
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      set({ token });
    }
  },

  // Login
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;

      get().setToken(token);
      set({ user, loading: false });
      return { success: true, user };
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Login failed';
      set({ error: errorMsg, loading: false });
      throw new Error(errorMsg);
    }
  },

  // Register
  register: async (email, password, name, phone, role = 'client') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/register', {
        email,
        password,
        name,
        phone,
        role,
      });
      const { user, token } = response.data;

      get().setToken(token);
      set({ user, loading: false });
      return { success: true, user };
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Registration failed';
      set({ error: errorMsg, loading: false });
      throw new Error(errorMsg);
    }
  },

  // Logout
  logout: () => {
    get().setToken(null);
    set({ user: null });
  },
}));

export const api = api;
