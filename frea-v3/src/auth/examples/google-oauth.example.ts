// Example of how to implement Google OAuth in your frontend application

/*
1. Frontend Implementation (React/JavaScript)

// Google OAuth Login Button
const GoogleLoginButton = () => {
  const handleGoogleLogin = () => {
    // Redirect to the Google OAuth endpoint
    window.location.href = '/auth/google';
  };

  return (
    <button onClick={handleGoogleLogin}>
      Sign in with Google
    </button>
  );
};

// Handle OAuth callback (if you want to handle it in frontend)
const handleOAuthCallback = async () => {
  try {
    const response = await fetch('/auth/google/callback');
    const data = await response.json();
    
    // Store the access token
    localStorage.setItem('accessToken', data.accessToken);
    
    // The refresh token is automatically stored in httpOnly cookie
    console.log('Login successful:', data.user);
  } catch (error) {
    console.error('OAuth error:', error);
  }
};

2. Environment Setup

Create a Google OAuth application in Google Cloud Console:
- Go to https://console.cloud.google.com/
- Create a new project or select existing one
- Enable Google+ API
- Go to Credentials > Create Credentials > OAuth 2.0 Client IDs
- Set application type to "Web application"
- Add authorized redirect URIs:
  - http://localhost:3000/auth/google/callback (development)
  - https://yourdomain.com/auth/google/callback (production)

3. Environment Variables

Add to your .env file:
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

4. Flow Explanation

1. User clicks "Sign in with Google"
2. Frontend redirects to /auth/google
3. Google OAuth guard redirects to Google's OAuth page
4. User authenticates with Google
5. Google redirects back to /auth/google/callback
6. Backend processes the OAuth response
7. If user doesn't exist, creates new user
8. If user exists, links Google account
9. Returns JWT tokens (access token in response, refresh token in cookie)
10. Frontend stores access token and user is logged in

5. User Management

- New OAuth users are automatically created
- Existing users with same email get their accounts linked
- Users can have both password and Google OAuth authentication
- All users get the same JWT token system

6. Security Features

- Refresh tokens are stored in httpOnly cookies
- Access tokens have short expiry (15 minutes)
- Automatic token refresh via /auth/refresh endpoint
- Secure cookie settings in production
*/
