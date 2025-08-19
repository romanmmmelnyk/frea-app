// Auth service for managing authentication with the backend
// This service handles signup, login, logout, and token refresh

import { config } from './config';
import { setCookie, deleteCookie } from './cookies';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  phoneNumber?: string;
  twoFactorEnabled: boolean;
  twoFactorSetupRequired: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface SignupData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

class AuthService {
  private accessToken: string | null = null;
  private refreshTimeout: NodeJS.Timeout | null = null;

  constructor() {
    // Try to restore token from localStorage on initialization
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem(config.auth.localStorageKey);
      if (this.accessToken) {
        console.log('🔑 Restored access token from localStorage');
        this.setupTokenRefresh();
      } else {
        console.log('ℹ️ No access token found in localStorage');
      }
      
      // Check for refresh token in cookies
      if (this.hasRefreshToken()) {
        console.log('🍪 Refresh token found in cookies');
      } else {
        console.log('ℹ️ No refresh token found in cookies');
      }
    }
  }

  /**
   * Get the current access token
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Set the access token (for external store synchronization)
   */
  setAccessTokenExternal(token: string | null): void {
    this.accessToken = token;
    if (token) {
      this.setupTokenRefresh();
      // Also set in cookies for middleware access
      this.setAccessTokenCookie(token);
    } else if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
      // Clear the cookie
      this.clearAccessTokenCookie();
    }
  }

  /**
   * Set access token in cookies for middleware access
   */
  private setAccessTokenCookie(token: string): void {
    setCookie('accessToken', token, {
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });
  }

  /**
   * Clear access token cookie
   */
  private clearAccessTokenCookie(): void {
    deleteCookie('accessToken', '/');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Check if refresh token exists in cookies
   */
  hasRefreshToken(): boolean {
    if (typeof document === 'undefined') return false;
    
    const cookies = document.cookie.split(';');
    return cookies.some(cookie => 
      cookie.trim().startsWith('refreshToken=')
    );
  }

  /**
   * Get refresh token from cookies
   */
  getRefreshToken(): string | null {
    if (typeof document === 'undefined') return null;
    
    const cookies = document.cookie.split(';');
    const refreshTokenCookie = cookies.find(cookie => 
      cookie.trim().startsWith('refreshToken=')
    );
    
    if (refreshTokenCookie) {
      return refreshTokenCookie.split('=')[1];
    }
    
    return null;
  }

  /**
   * Store the access token and set up automatic refresh
   */
  private setAccessToken(token: string): void {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem(config.auth.localStorageKey, token);
    }
    this.setupTokenRefresh();
    // Also set in cookies for middleware access
    this.setAccessTokenCookie(token);
  }

  /**
   * Clear the access token and cleanup
   */
  private clearAccessToken(): void {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(config.auth.localStorageKey);
    }
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
    }
    // Also clear the cookie
    this.clearAccessTokenCookie();
  }

  /**
   * Set up automatic token refresh before expiration
   */
  private setupTokenRefresh(): void {
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
    }

    // Refresh token 5 minutes before it expires (assuming 1 hour expiry)
    this.refreshTimeout = setTimeout(() => {
      this.refreshToken();
    }, config.auth.tokenRefreshInterval);
  }

  /**
   * Make authenticated API requests
   */
  private async makeAuthenticatedRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.accessToken) {
      throw new Error('No access token available');
    }

    const response = await fetch(`${config.api.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
        ...options.headers,
      },
    });

    if (response.status === 401) {
      // Token expired, try to refresh
      try {
        await this.refreshToken();
        // Retry the request with new token
        const retryResponse = await fetch(`${config.api.baseUrl}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.accessToken}`,
            ...options.headers,
          },
        });
        
        if (!retryResponse.ok) {
          throw new Error(`Request failed: ${retryResponse.statusText}`);
        }
        
        return retryResponse.json();
      } catch (refreshError) {
        // Refresh failed, user needs to login again
        this.clearAccessToken();
        throw new Error('Authentication expired. Please login again.');
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Request failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * User registration
   */
  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${config.api.baseUrl}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include', // Include cookies for refresh token
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Signup failed: ${response.statusText}`);
      }

      const result: AuthResponse = await response.json();
      this.setAccessToken(result.accessToken);
      return result;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Signup failed');
    }
  }

  /**
   * User login
   */
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${config.api.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include', // Include cookies for refresh token
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Login failed: ${response.statusText}`);
      }

      const result: AuthResponse = await response.json();
      this.setAccessToken(result.accessToken);
      return result;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  /**
   * User logout
   */
  async logout(): Promise<void> {
    try {
      console.log('🚪 Auth service: Starting logout...');
      
      if (this.accessToken) {
        console.log('🔑 Auth service: Attempting to call backend logout endpoint...');
        try {
          await this.makeAuthenticatedRequest('/auth/logout', {
            method: 'POST',
            credentials: 'include',
          });
          console.log('✅ Auth service: Backend logout successful');
        } catch (error) {
          console.warn('⚠️ Auth service: Backend logout failed, but continuing with local cleanup:', error);
        }
      } else {
        console.log('ℹ️ Auth service: No access token found, skipping backend call');
      }
    } catch (error) {
      console.error('❌ Auth service: Unexpected error during logout:', error);
    } finally {
      console.log('🧹 Auth service: Cleaning up local state...');
      this.clearAccessToken();
      console.log('✅ Auth service: Logout complete');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthResponse> {
    try {
      console.log('🔄 Attempting to refresh access token...');
      
      const response = await fetch(`${config.api.baseUrl}/auth/refresh`, {
        method: 'GET',
        credentials: 'include', // Include cookies for refresh token
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Refresh token response not ok:', response.status, errorText);
        throw new Error(`Token refresh failed: ${response.status} ${response.statusText}`);
      }

      const result: AuthResponse = await response.json();
      console.log('✅ Access token refreshed successfully');
      this.setAccessToken(result.accessToken);
      return result;
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      this.clearAccessToken();
      throw new Error('Token refresh failed. Please login again.');
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    return this.makeAuthenticatedRequest<User>('/auth/profile');
  }

  /**
   * Update current user profile
   */
  async updateProfile(updateData: { firstName?: string; lastName?: string; phoneNumber?: string; avatar?: string }): Promise<User> {
    try {
      const response = await fetch(`${config.api.baseUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAccessToken()}`,
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.statusText}`);
      }

      const updatedUser = await response.json();
      return updatedUser;
    } catch (error) {
      console.error('Profile update failed:', error);
      throw error;
    }
  }

  async uploadAvatar(file: File): Promise<User> {
    try {
      console.log('🔄 Starting avatar upload...', { 
        fileName: file.name, 
        fileSize: file.size, 
        fileType: file.type 
      });

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${config.api.baseUrl}/auth/profile/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.getAccessToken()}`,
        },
        body: formData,
      });

      console.log('📡 Avatar upload response:', { 
        status: response.status, 
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        let errorMessage = `Failed to upload avatar: ${response.statusText}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (parseError) {
          console.warn('Could not parse error response:', parseError);
        }

        console.error('❌ Avatar upload failed:', errorMessage);
        throw new Error(errorMessage);
      }

      const updatedUser = await response.json();
      console.log('✅ Avatar upload successful:', updatedUser);
      return updatedUser;
    } catch (error) {
      console.error('💥 Avatar upload error:', error);
      
      if (error instanceof Error) {
        throw error;
      }
      
      throw new Error('Avatar upload failed. Please try again.');
    }
  }

  /**
   * Set up 2FA with phone number
   */
  async setupTwoFactor(phoneNumber: string): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/setup', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  }

  /**
   * Enable or disable 2FA
   */
  async enableTwoFactor(enabled: boolean): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/enable', {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    });
  }

  /**
   * Get 2FA status
   */
  async getTwoFactorStatus(): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/status');
  }

  /**
   * Google OAuth login
   */
  async googleLogin(): Promise<void> {
    // Redirect to backend Google OAuth endpoint
    window.location.href = `${config.api.baseUrl}/auth/google`;
  }
}

// Export a singleton instance
export const authService = new AuthService();

// Export the class for testing or if multiple instances are needed
export { AuthService };
