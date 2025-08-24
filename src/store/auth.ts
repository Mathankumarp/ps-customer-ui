import { create } from 'zustand';
import { AuthUser } from '@/types';
import Cookies from 'js-cookie';
import { isTokenExpired } from '@/lib/tokenUtils';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  initializeFromCookies: () => void;
}

// Safe helper functions to manage cookies - only access when browser is available
const getTokenFromCookie = (): string | null => {
  try {
    if (typeof window === 'undefined') return null;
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
    if (typeof window === 'undefined') return null;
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
  try {
    if (typeof window === 'undefined') return false;
    const token = getTokenFromCookie();
    const isAuth = !!token;
    console.log('Checking authentication from cookie:', isAuth);
    return isAuth;
  } catch (error) {
    console.error('Error checking authentication from cookie:', error);
    return false;
  }
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: (user, token) => {
    console.log('Login called with:', { user, token });
    
    // Validate token before storing
    if (isTokenExpired(token)) {
      console.error('Cannot login with expired token');
      throw new Error('Token is expired');
    }
    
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
  // Initialize auth state from cookies when safe to do so
  initializeFromCookies: () => {
    try {
      const user = getUserFromCookie();
      const token = getTokenFromCookie();
      const isAuthenticated = isAuthenticatedFromCookie();
      
      set({
        user,
        token,
        isAuthenticated,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error initializing auth from cookies:', error);
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },
}));
