# Auth Module

This module provides JWT-based authentication with the following endpoints:

## Endpoints

- `POST /auth/signup` - User registration (public)
- `POST /auth/login` - User login (public)
- `POST /auth/logout` - User logout (requires authentication)
- `GET /auth/refresh` - Refresh access token (public)
- `GET /auth/profile` - Get current user profile (requires authentication)
- `GET /auth/google` - Initiate Google OAuth login (public)
- `GET /auth/google/callback` - Google OAuth callback (public)

## Environment Variables

Add the following to your `.env` file:

```env
# JWT
JWT_SECRET=your-super-secret-jwt-key-here

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Environment
NODE_ENV=development
```

## Usage

### Signup
```bash
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Protected Routes
The JWT guard is applied globally, so all routes are protected by default. Use the `@Public()` decorator to make routes public:

```typescript
// Public route (no authentication required)
@Public()
@Get('public-endpoint')
getPublicData() {
  return { message: 'This is public' };
}

// Protected route (authentication required)
@Get('protected-endpoint')
getProtectedData() {
  return { message: 'This is protected' };
}
```

### Getting Current User
Use the `@CurrentUser()` decorator to get the current authenticated user:

```typescript
@Get('profile')
getProfile(@CurrentUser() user: CurrentUser) {
  return {
    id: user.sub,
    email: user.email,
  };
}
```

### Google OAuth
Google OAuth is supported for easy user authentication:

```typescript
// Frontend redirect to initiate OAuth
window.location.href = '/auth/google';

// The callback will handle the OAuth response and return tokens
// Users are automatically created if they don't exist
```

### Role-Based Access Control
Use the `@Roles()` decorator and `RolesGuard` for role-based access control:

```typescript
@Post('admin-only')
@UseGuards(RolesGuard)
@Roles('admin')
adminOnlyEndpoint() {
  return { message: 'Admin only' };
}
```

## Features

- JWT access tokens (15 minutes expiry)
- HTTP-only refresh token cookies (7 days expiry)
- bcrypt password hashing
- Prisma integration for user management
- Comprehensive validation with class-validator
- Global JWT authentication guard
- Public route decorator
- Current user decorator
- Role-based access control support
- Google OAuth integration
- Automatic user creation for OAuth users
- Account linking for existing users
