# client auth

- `src/lib/auth.ts` talks to the api
- `src/stores/authStore.ts` holds the user
- `src/components/providers/AuthProvider.tsx`
- `useAuth`, `useAuthStore`, `useAuthGuard`, `useGuestGuard`

signup, login, google, refresh. access token in localStorage, refresh in an httpOnly cookie. on load it tries the stored access token, then the refresh cookie.

`useAuthGuard` sends you to `/auth/signin` if you're logged out. `useGuestGuard` sends you to `/app` if you're already in. middleware does the same for `/app/*` and keeps a `redirect` query.

google:

1. button hits the api `/auth/google`
2. google comes back to the api callback
3. api sets cookies and redirects to `/auth/google-callback`
4. client finishes and goes to `/app`

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

pages: `/auth/signin`, `/auth/signup`, `/app/settings`.
