// Cookie utility functions for authentication

/**
 * Set a cookie with proper attributes
 */
export function setCookie(name: string, value: string, options: {
  maxAge?: number;
  path?: string;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
} = {}) {
  const {
    maxAge = 7 * 24 * 60 * 60, // 7 days default
    path = '/',
    secure = process.env.NODE_ENV === 'production',
    sameSite = process.env.NODE_ENV === 'production' ? 'Strict' : 'Lax'
  } = options;

  let cookie = `${name}=${value}; path=${path}; max-age=${maxAge}; SameSite=${sameSite}`;
  
  if (secure) {
    cookie += '; Secure';
  }

  if (typeof document !== 'undefined') {
    document.cookie = cookie;
  }
}

/**
 * Get a cookie value by name
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
}

/**
 * Delete a cookie
 */
export function deleteCookie(name: string, path: string = '/') {
  if (typeof document !== 'undefined') {
    document.cookie = `${name}=; path=${path}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}

/**
 * Parse cookies from a cookie header string
 */
export function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  
  if (!cookieHeader) return cookies;
  
  cookieHeader.split(';').forEach(cookie => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      cookies[name] = value;
    }
  });
  
  return cookies;
}
