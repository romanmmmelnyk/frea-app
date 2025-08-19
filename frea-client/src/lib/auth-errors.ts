export interface AuthError {
  code: string;
  message: string;
  field?: string;
  suggestions?: string[];
}

export class AuthErrorHandler {
  private static errorMap: Record<string, AuthError> = {
    // Validation errors
    'VALIDATION_ERROR': {
      code: 'VALIDATION_ERROR',
      message: 'Please check your input and try again.',
      suggestions: ['Ensure all required fields are filled', 'Check password requirements', 'Verify email format']
    },
    
    // Authentication errors
    'INVALID_CREDENTIALS': {
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password.',
      suggestions: ['Check your email address', 'Verify your password', 'Ensure caps lock is off']
    },
    
    'USER_NOT_FOUND': {
      code: 'USER_NOT_FOUND',
      message: 'No account found with this email address.',
      suggestions: ['Check your email address', 'Create a new account', 'Try a different email']
    },
    
    'ACCOUNT_LOCKED': {
      code: 'ACCOUNT_LOCKED',
      message: 'Your account has been temporarily locked due to multiple failed login attempts.',
      suggestions: ['Wait 15 minutes before trying again', 'Reset your password', 'Contact support if the issue persists']
    },
    
    // Registration errors
    'USER_ALREADY_EXISTS': {
      code: 'USER_ALREADY_EXISTS',
      message: 'An account with this email already exists.',
      suggestions: ['Try signing in instead', 'Use a different email address', 'Reset your password if you forgot it']
    },
    
    'WEAK_PASSWORD': {
      code: 'WEAK_PASSWORD',
      message: 'Password does not meet security requirements.',
      suggestions: ['Use at least 8 characters', 'Include uppercase and lowercase letters', 'Add numbers and special characters']
    },
    
    'INVALID_EMAIL': {
      code: 'INVALID_EMAIL',
      message: 'Please enter a valid email address.',
      suggestions: ['Check for typos', 'Ensure @ symbol is present', 'Verify domain is correct']
    },
    
    // Token errors
    'TOKEN_EXPIRED': {
      code: 'TOKEN_EXPIRED',
      message: 'Your session has expired. Please sign in again.',
      suggestions: ['Sign in with your credentials', 'Check your internet connection', 'Clear browser cookies if the issue persists']
    },
    
    'INVALID_TOKEN': {
      code: 'INVALID_TOKEN',
      message: 'Invalid or corrupted authentication token.',
      suggestions: ['Sign in again', 'Clear browser cookies', 'Try a different browser']
    },
    
    'REFRESH_TOKEN_FAILED': {
      code: 'REFRESH_TOKEN_FAILED',
      message: 'Failed to refresh your session. Please sign in again.',
      suggestions: ['Sign in with your credentials', 'Check your internet connection', 'Clear browser cookies']
    },
    
    // Network errors
    'NETWORK_ERROR': {
      code: 'NETWORK_ERROR',
      message: 'Network connection error. Please check your internet connection.',
      suggestions: ['Check your internet connection', 'Try again in a few moments', 'Check if the service is available']
    },
    
    'SERVER_ERROR': {
      code: 'SERVER_ERROR',
      message: 'Server error. Please try again later.',
      suggestions: ['Try again in a few moments', 'Check if the service is available', 'Contact support if the issue persists']
    },
    
    // Rate limiting
    'RATE_LIMITED': {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait before trying again.',
      suggestions: ['Wait a few minutes', 'Try again later', 'Contact support if you need immediate assistance']
    },
    
    // Google OAuth errors
    'GOOGLE_OAUTH_FAILED': {
      code: 'GOOGLE_OAUTH_FAILED',
      message: 'Google sign-in failed. Please try again.',
      suggestions: ['Try signing in again', 'Check your Google account settings', 'Try using email/password instead']
    },
    
    'GOOGLE_ACCOUNT_LINKED': {
      code: 'GOOGLE_ACCOUNT_LINKED',
      message: 'This Google account is already linked to another user.',
      suggestions: ['Use a different Google account', 'Sign in with email/password', 'Contact support for assistance']
    }
  };

  static getError(error: any): AuthError {
    // If it's already an AuthError, return it
    if (error && typeof error === 'object' && 'code' in error) {
      return error as AuthError;
    }

    // Extract error message
    const message = error?.message || error?.error || error?.toString() || 'An unexpected error occurred';
    
    // Try to match error message to known error types
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('already exists') || lowerMessage.includes('user already exists')) {
      return this.errorMap.USER_ALREADY_EXISTS;
    }
    
    if (lowerMessage.includes('invalid credentials') || lowerMessage.includes('invalid email or password')) {
      return this.errorMap.INVALID_CREDENTIALS;
    }
    
    if (lowerMessage.includes('password') && lowerMessage.includes('weak')) {
      return this.errorMap.WEAK_PASSWORD;
    }
    
    if (lowerMessage.includes('email') && lowerMessage.includes('invalid')) {
      return this.errorMap.INVALID_EMAIL;
    }
    
    if (lowerMessage.includes('token expired') || lowerMessage.includes('expired')) {
      return this.errorMap.TOKEN_EXPIRED;
    }
    
    if (lowerMessage.includes('network') || lowerMessage.includes('connection')) {
      return this.errorMap.NETWORK_ERROR;
    }
    
    if (lowerMessage.includes('server error') || lowerMessage.includes('internal server')) {
      return this.errorMap.SERVER_ERROR;
    }
    
    if (lowerMessage.includes('rate limit') || lowerMessage.includes('too many requests')) {
      return this.errorMap.RATE_LIMITED;
    }
    
    if (lowerMessage.includes('google') && lowerMessage.includes('failed')) {
      return this.errorMap.GOOGLE_OAUTH_FAILED;
    }
    
    // Default error
    return {
      code: 'UNKNOWN_ERROR',
      message: message,
      suggestions: ['Try again', 'Check your input', 'Contact support if the issue persists']
    };
  }

  static getFieldError(error: any, field: string): string | null {
    const authError = this.getError(error);
    
    // Check if error is related to a specific field
    if (authError.field === field) {
      return authError.message;
    }
    
    // Check if error message mentions the field
    const lowerMessage = authError.message.toLowerCase();
    const lowerField = field.toLowerCase();
    
    if (lowerMessage.includes(lowerField)) {
      return authError.message;
    }
    
    return null;
  }

  static getSuggestions(error: any): string[] {
    const authError = this.getError(error);
    return authError.suggestions || [];
  }

  static isRetryable(error: any): boolean {
    const authError = this.getError(error);
    const retryableCodes = ['NETWORK_ERROR', 'SERVER_ERROR', 'RATE_LIMITED'];
    return retryableCodes.includes(authError.code);
  }

  static getRetryDelay(error: any): number {
    const authError = this.getError(error);
    
    switch (authError.code) {
      case 'RATE_LIMITED':
        return 60000; // 1 minute
      case 'NETWORK_ERROR':
        return 5000; // 5 seconds
      case 'SERVER_ERROR':
        return 10000; // 10 seconds
      default:
        return 0; // No retry
    }
  }
}

