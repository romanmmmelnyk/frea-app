# Authentication System

This document describes the authentication system implemented in the Frea client application.

## Overview

The authentication system consists of:
- **Auth Service** (`src/lib/auth.ts`) - Core authentication logic and API calls
- **Auth Store** (`src/stores/authStore.ts`) - Global state management using Zustand
- **Auth Provider** (`src/components/providers/AuthProvider.tsx`) - React context provider
- **Auth Hooks** (`src/hooks/useAuth.ts` and `src/hooks/useAuthStore.ts`) - React hooks for components

## Features

- ✅ User registration and login
- ✅ JWT token management with automatic refresh
- ✅ Google OAuth integration
- ✅ Persistent authentication state
- ✅ Automatic token refresh before expiration
- ✅ **Automatic token refresh on app load** (NEW!)
- ✅ Global state management with Zustand
- ✅ TypeScript support
- ✅ Route protection middleware
- ✅ Automatic redirects for unauthenticated users
- ✅ Guest route protection (redirects authenticated users away from auth pages)

## Usage

### Basic Authentication

```tsx
import { useAuthStore } from '@/stores/authStore';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuthStore();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <p>Welcome, {user?.email}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Login Form

```tsx
import { useAuthStore } from '@/stores/authStore';

function LoginForm() {
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      // Redirect or show success message
    } catch (error) {
      // Handle error
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}
```

### Google OAuth

```tsx
import { useAuthStore } from '@/stores/authStore';

function GoogleLoginButton() {
  const { googleLogin } = useAuthStore();

  return (
    <button onClick={googleLogin}>
      Continue with Google
    </button>
  );
}
```

**Flow:**
1. User clicks "Continue with Google" button
2. Frontend redirects to `/auth/google` (backend)
3. Backend redirects to Google OAuth
4. User authenticates with Google
5. Google redirects back to `/auth/google/callback` (backend)
6. Backend processes OAuth and sets cookies
7. Backend redirects to `/auth/google-callback` (frontend)
8. Frontend processes callback and logs user in
9. User is redirected to `/app`

### Route Protection

```tsx
import { useAuthGuard } from '@/hooks/useAuthGuard';

function ProtectedPage() {
  // Redirects to /auth/signin if not authenticated
  const { isAuthenticated, isLoading } = useAuthGuard();
  
  if (isLoading || !isAuthenticated) {
    return <LoadingSpinner />;
  }
  
  return <div>Protected content</div>;
}
```

### Guest Route Protection

```tsx
import { useGuestGuard } from '@/hooks/useAuthGuard';

function SignInPage() {
  // Redirects to /app if already authenticated
  useGuestGuard();
  
  return <div>Sign in form</div>;
}
```

## API Endpoints

The auth service communicates with these backend endpoints:

- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/refresh` - Refresh access token
- `GET /auth/profile` - Get user profile
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/google/callback` - Google OAuth callback

## Configuration

Environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Default values are configured in `src/lib/config.ts`.

## State Management

The auth store manages:

- `user` - Current user information
- `accessToken` - JWT access token
- `isAuthenticated` - Authentication status
- `isLoading` - Loading state for auth operations

## Token Management

- Access tokens are stored in localStorage
- Refresh tokens are stored in httpOnly cookies
- Automatic token refresh 5 minutes before expiration
- Automatic retry of failed requests with expired tokens
- **Automatic token refresh on app initialization** (NEW!)
  - Checks for stored access token first
  - Falls back to refresh token if access token is invalid
  - Seamlessly restores user session

## Security Features

- HTTP-only cookies for refresh tokens
- Secure token storage
- Automatic token cleanup on logout
- CSRF protection through proper cookie settings

## Error Handling

The system provides comprehensive error handling:

- Network errors
- Authentication failures
- Token expiration
- Invalid credentials
- Server errors

## Integration

The auth system is integrated into:

- Sign-in page (`/auth/signin`)
- Sign-up page (`/auth/signup`)
- Settings page (`/app/settings`)
- Main app layout
- Navigation components

## Route Protection

### Middleware Protection
- **`/app/*` routes** are automatically protected by Next.js middleware
- Unauthenticated users are redirected to `/auth/signin?redirect=/app/...`
- After successful authentication, users are redirected back to their original destination

### Component-Level Protection
- Use `useAuthGuard()` hook to protect individual components
- Use `useGuestGuard()` hook to prevent authenticated users from accessing auth pages
- Automatic loading states while checking authentication

### Protected Routes
- `/app` - Main application dashboard
- `/app/settings` - User settings and profile
- `/app/billing` - Billing and subscription
- `/app/chats` - Chat history
- `/app/new-chat` - Start new conversation

## Future Enhancements

Potential improvements:

- Multi-factor authentication
- Social login providers (Facebook, GitHub, etc.)
- Password reset functionality
- Email verification
- Session management
- Role-based access control
