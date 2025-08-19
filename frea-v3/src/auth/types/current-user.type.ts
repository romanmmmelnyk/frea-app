export interface CurrentUserType {
  sub: string; // User ID
  email: string;
  password?: string; // Only available during login
  iat?: number; // Token issued at
  exp?: number; // Token expiration
}

