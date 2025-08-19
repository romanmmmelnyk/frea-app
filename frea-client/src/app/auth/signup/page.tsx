'use client';

import { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Mail, Lock, User, Chrome, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useGuestGuard } from '@/hooks/useAuthGuard';

const signUpSchema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .regex(/^[a-zA-Z\s\-']+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters')
    .regex(/^[a-zA-Z\s\-']+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignUpForm = z.infer<typeof signUpSchema>;

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
}

const passwordRequirements: PasswordRequirement[] = [
  { label: 'At least 8 characters', test: (pwd) => pwd.length >= 8 },
  { label: 'At least one uppercase letter', test: (pwd) => /[A-Z]/.test(pwd) },
  { label: 'At least one lowercase letter', test: (pwd) => /[a-z]/.test(pwd) },
  { label: 'At least one number', test: (pwd) => /\d/.test(pwd) },
  { label: 'At least one special character', test: (pwd) => /[@$!%*?&]/.test(pwd) },
];

function SignUpContent() {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup, isLoading, googleLogin } = useAuthStore();
  
  // Get the redirect URL from query params
  const redirectTo = searchParams.get('redirect') || '/app';
  
  // Redirect if already authenticated
  useGuestGuard();

  const form = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const password = form.watch('password');
  const passwordStrength = passwordRequirements.map(req => ({
    ...req,
    met: req.test(password),
  }));

  const onSubmit = async (data: SignUpForm) => {
    setError(null);
    
    try {
      await signup(data.email, data.password, data.firstName, data.lastName);
      
      // Redirect to the original requested URL or default to app
      router.push(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[color:var(--color-surface-base)]">
      <div className="w-full max-w-md">
        {/* Back to home */}
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-[color:var(--color-text-med)] hover:text-[color:var(--color-text-high)] transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to home
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[color:var(--color-text-high)] mb-2">
            Create account
          </h1>
          <p className="text-[color:var(--color-text-med)]">
            Sign up to get started with your property insights
          </p>
        </div>

        {/* Form */}
        <div className="bg-[color:var(--color-surface-elevated)] border border-[color:var(--color-surface-divider)] rounded-[var(--radius-2xl)] p-8 shadow-[var(--shadow-md)]">
          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-[color:var(--color-state-danger-subtle)] border border-[color:var(--color-state-danger)] rounded-[var(--radius-lg)] text-[color:var(--color-state-danger)]">
              {error}
            </div>
          )}
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[color:var(--color-text-high)]">First Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
                        <Input
                          {...field}
                          type="text"
                          placeholder="Enter your first name"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[color:var(--color-state-danger)]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[color:var(--color-text-high)]">Last Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
                        <Input
                          {...field}
                          type="text"
                          placeholder="Enter your last name"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[color:var(--color-state-danger)]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[color:var(--color-text-high)]">Email</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
                        <Input
                          {...field}
                          type="email"
                          placeholder="Enter your email"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[color:var(--color-state-danger)]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[color:var(--color-text-high)]">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
                        <Input
                          {...field}
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Create a password"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)]"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-[color:var(--color-state-danger)]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[color:var(--color-text-high)]">Confirm Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
                        <Input
                          {...field}
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Confirm your password"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)]"
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-[color:var(--color-state-danger)]" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] rounded-[var(--radius-xl)] h-12 font-semibold"
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          </Form>

          {/* Password Requirements */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-[color:var(--color-text-high)] mb-2">Password Requirements:</h3>
            <ul className="list-disc list-inside text-[color:var(--color-text-med)]">
              {passwordStrength.map((req, index) => (
                <li key={index} className={`flex items-center ${req.met ? 'text-[color:var(--color-state-success)]' : 'text-[color:var(--color-state-danger)]'}`}>
                  {req.met ? <CheckCircle size={16} className="mr-2" /> : <XCircle size={16} className="mr-2" />}
                  {req.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[color:var(--color-surface-divider)]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[color:var(--color-surface-elevated)] text-[color:var(--color-text-muted)]">
                Or continue with
              </span>
            </div>
          </div>

          {/* Google button */}
          <Button
            type="button"
            variant="outline"
            onClick={googleLogin}
            className="w-full border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-[var(--radius-xl)] h-12 font-semibold"
          >
            <Chrome size={16} className="mr-2" />
            Continue with Google
          </Button>

          {/* Sign in link */}
          <div className="text-center mt-6">
            <p className="text-[color:var(--color-text-med)]">
              Already have an account?{' '}
              <Link 
                href="/auth/signin" 
                className="text-[color:var(--color-brand-primary)] hover:text-[color:var(--color-brand-primary-hover)] font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignUpContent />
    </Suspense>
  );
}
