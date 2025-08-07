import { create } from 'zustand';
import { AuthUser } from '@/types';
import Cookies from 'js-cookie';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

// Helper functions to manage cookies
const getTokenFromCookie = (): string | null => {
  try {
    const token = Cookies.get('auth_token');
    console.log('Getting token from cookie:', token);
    return token || null;
  } catch (error) {
    console.error('Error getting token from cookie:', error);
    return null;
  }
};

const getUserFromCookie = (): AuthUser | null => {
  try {
    const userStr = Cookies.get('auth_user');
    console.log('Getting user from cookie:', userStr);
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error parsing user from cookie:', error);
    return null;
  }
};

const isAuthenticatedFromCookie = (): boolean => {
  const token = getTokenFromCookie();
  const isAuth = !!token;
  console.log('Checking authentication from cookie:', isAuth);
  return isAuth;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: getUserFromCookie(),
  token: getTokenFromCookie(),
  isAuthenticated: isAuthenticatedFromCookie(),
  isLoading: false,
  login: (user, token) => {
    console.log('Login called with:', { user, token });
    
    try {
      // Store in cookies with 7 days expiration (remove secure for localhost)
      Cookies.set('auth_token', token, { expires: 7, sameSite: 'lax' });
      Cookies.set('auth_user', JSON.stringify(user), { expires: 7, sameSite: 'lax' });
      
      console.log('Cookies set successfully');
      console.log('Token stored:', Cookies.get('auth_token'));
      console.log('User stored:', Cookies.get('auth_user'));
      
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error storing auth data:', error);
    }
  },
  logout: () => {
    console.log('Logout called');
    
    try {
      // Remove cookies
      Cookies.remove('auth_token');
      Cookies.remove('auth_user');
      
      console.log('Cookies removed successfully');
      
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  },
  setLoading: (isLoading) => set({ isLoading }),
}));