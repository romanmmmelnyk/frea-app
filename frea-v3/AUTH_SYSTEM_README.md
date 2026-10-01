# auth

signup, login, google, jwt. refresh cookie is httpOnly.

password: 8 to 128 chars, upper, lower, number, and one of `@$!%*?&`. hashed with bcrypt.

access token about 15 minutes. refresh cookie about 7 days.

public:

```
POST /auth/signup
POST /auth/login
GET  /auth/refresh
GET  /auth/cors-test
```

needs a token:

```
GET  /auth/profile
PUT  /auth/profile
POST /auth/logout
```

errors come back as `{ code, message, field?, suggestions? }`.

env:

```
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
COOKIE_SECRET=
NODE_ENV=development
```

front side is `useAuth` / `useEnhancedAuth` and `authStore`. `/app/*` is behind middleware, guests get sent to `/auth/signin`.
