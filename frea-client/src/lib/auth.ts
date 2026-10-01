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
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem(config.auth.localStorageKey);
      if (this.accessToken) {
        console.log('🔑 Restored access token from localStorage');
        this.setupTokenRefresh();
      } else {
        console.log('ℹ️ No access token found in localStorage');
      }
      
      if (this.hasRefreshToken()) {
        console.log('🍪 Refresh token found in cookies');
      } else {
        console.log('ℹ️ No refresh token found in cookies');
      }
    }
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessTokenExternal(token: string | null): void {
    this.accessToken = token;
    if (token) {
      this.setupTokenRefresh();
      this.setAccessTokenCookie(token);
    } else if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
      this.clearAccessTokenCookie();
    }
  }

  private setAccessTokenCookie(token: string): void {
    setCookie('accessToken', token, {
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });
  }

  private clearAccessTokenCookie(): void {
    deleteCookie('accessToken', '/');
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  hasRefreshToken(): boolean {
    if (typeof document === 'undefined') return false;
    
    const cookies = document.cookie.split(';');
    return cookies.some(cookie => 
      cookie.trim().startsWith('refreshToken=')
    );
  }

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

  private setAccessToken(token: string): void {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem(config.auth.localStorageKey, token);
    }
    this.setupTokenRefresh();
    this.setAccessTokenCookie(token);
  }

  private clearAccessToken(): void {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(config.auth.localStorageKey);
    }
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
      this.refreshTimeout = null;
    }
    this.clearAccessTokenCookie();
  }

  private setupTokenRefresh(): void {
    if (this.refreshTimeout) {
      clearTimeout(this.refreshTimeout);
    }

    this.refreshTimeout = setTimeout(() => {
      this.refreshToken();
    }, config.auth.tokenRefreshInterval);
  }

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
      try {
        await this.refreshToken();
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

  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${config.api.baseUrl}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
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

  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${config.api.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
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

  async refreshToken(): Promise<AuthResponse> {
    try {
      console.log('🔄 Attempting to refresh access token...');
      
      const response = await fetch(`${config.api.baseUrl}/auth/refresh`, {
        method: 'GET',
        credentials: 'include',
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

  async getProfile(): Promise<User> {
    return this.makeAuthenticatedRequest<User>('/auth/profile');
  }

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

  async setupTwoFactor(phoneNumber: string): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/setup', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  }

  async enableTwoFactor(enabled: boolean): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/enable', {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    });
  }

  async getTwoFactorStatus(): Promise<any> {
    return this.makeAuthenticatedRequest<any>('/auth/2fa/status');
  }

  async googleLogin(): Promise<void> {
    window.location.href = `${config.api.baseUrl}/auth/google`;
  }
}

export const authService = new AuthService();

export { AuthService };
