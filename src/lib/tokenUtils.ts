
import { useAuthStore } from '@/store/auth';

export interface TokenPayload {
  exp: number;
  iat: number;
  [key: string]: any;
}

// Decode JWT token without verification (for expiration checking)
export const decodeToken = (token: string): TokenPayload | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

// Check if token is expired
export const isTokenExpired = (token: string): boolean => {
  // Handle mock tokens for testing/demo purposes
  if (token.startsWith('mock-jwt-token-')) {
    return false; // Mock tokens never expire for demo
  }
  
  const payload = decodeToken(token);
  if (!payload || !payload.exp) {
    return true; // Consider invalid tokens as expired
  }
  
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
};

// Get time until token expires (in milliseconds)
export const getTimeUntilExpiration = (token: string): number => {
  // Handle mock tokens for testing/demo purposes
  if (token.startsWith('mock-jwt-token-')) {
    return 24 * 60 * 60 * 1000; // Mock tokens last 24 hours for demo
  }
  
  const payload = decodeToken(token);
  if (!payload || !payload.exp) {
    return 0;
  }
  
  const currentTime = Math.floor(Date.now() / 1000);
  const timeLeft = payload.exp - currentTime;
  return timeLeft > 0 ? timeLeft * 1000 : 0;
};

// Auto logout when token expires
export const startTokenExpirationChecker = () => {
  const checkTokenExpiration = () => {
    const { token, logout, isAuthenticated } = useAuthStore.getState();
    
    if (!isAuthenticated || !token) {
      return;
    }

    if (isTokenExpired(token)) {
      console.log('Token expired, logging out user');
      logout();
      // Redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return;
    }

    // Schedule next check
    const timeUntilExpiration = getTimeUntilExpiration(token);
    if (timeUntilExpiration > 0) {
      // Check again when token is about to expire (5 minutes before)
      const nextCheck = Math.min(timeUntilExpiration - (5 * 60 * 1000), 60000); // Max 1 minute intervals
      if (nextCheck > 0) {
        setTimeout(checkTokenExpiration, nextCheck);
      } else {
        // Token expires within 5 minutes, check every 10 seconds
        setTimeout(checkTokenExpiration, 10000);
      }
    }
  };

  // Start checking
  checkTokenExpiration();
};
