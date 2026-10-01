export interface CurrentUserType {
  sub: string;
  email: string;
  password?: string;
  iat?: number;
  exp?: number;
}

