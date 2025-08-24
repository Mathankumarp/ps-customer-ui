
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { isTokenExpired, startTokenExpirationChecker } from '@/lib/tokenUtils';

export const useTokenValidation = () => {
  const { token, logout, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    // Check token immediately on mount
    if (isTokenExpired(token)) {
      console.log('Token is already expired, logging out');
      logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return;
    }

    // Start the token expiration checker
    startTokenExpirationChecker();

    // Cleanup function
    return () => {
      // Token checker will handle its own cleanup through timeouts
    };
  }, [token, isAuthenticated, logout]);

  // Also check token validity when the app gains focus
  useEffect(() => {
    const handleFocus = () => {
      if (isAuthenticated && token && isTokenExpired(token)) {
        console.log('Token expired while app was in background, logging out');
        logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [token, isAuthenticated, logout]);
};
