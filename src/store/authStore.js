import { create } from 'zustand';
import { authAPI, usersAPI } from '../services/api';

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  isLoading: false,
  error: null,

  // ── Login ──────────────────────────────────────
  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login(credentials);
      const { accessToken, refreshToken, expiresIn, mustChangePassword } = response.data; // ✅

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      const userResponse = await usersAPI.getMe();
      const userData = userResponse.data;

      // ✅ إذا profilePictureUrl جاء كاسم ملف فقط، حوّله لـ URL كامل
      if (userData.profilePictureUrl && !userData.profilePictureUrl.startsWith('http')) {
        userData.profilePictureUrl =
          `http://localhost:8081/profile-pictures/${userData.id}`;
      }

      set({
        accessToken,
        refreshToken,
        user: { ...userData, mustChangePassword }, // ✅
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { ...userData, mustChangePassword }; // ✅
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Login failed',
      });
      throw error;
    }
  },

  // ── Logout ─────────────────────────────────────
  logout: async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        error: null,
      });
    }
  },

  fetchUser: async () => {
    set({ isLoading: true });
    try {
      const response = await usersAPI.getMe();
      const userData = response.data;

      if (userData.profilePictureUrl && !userData.profilePictureUrl.startsWith('http')) {
        userData.profilePictureUrl =
          `http://localhost:8081/profile-pictures/${userData.id}`;
      }

      set({ user: userData, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      get().logout();
    }
  },

  // ── تحديث بيانات المستخدم ──────────────────────
  setUser: (user) => set({ user }),

  // ── مسح الأخطاء ───────────────────────────────
  clearError: () => set({ error: null }),
}));

export default useAuthStore;