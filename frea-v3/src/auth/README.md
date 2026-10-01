# auth module

jwt guard is global. `@Public()` opts a route out. `@CurrentUser()` is the payload. `@Roles()` plus `RolesGuard` if i ever use roles.

```
POST /auth/signup
POST /auth/login
POST /auth/logout          needs auth
GET  /auth/refresh
GET  /auth/profile         needs auth
GET  /auth/google
GET  /auth/google/callback
```

```
JWT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
NODE_ENV=development
```

signup / login body is `{ email, password }`.

access token ~15 min. refresh cookie ~7 days, httpOnly. google users get a row if they don't have one, or get linked if the email already exists.

```ts
@Public()
@Get('public-endpoint')

@Get('profile')
getProfile(@CurrentUser() user: CurrentUser)
```

front starts google with `window.location.href = '/auth/google'`.
