'use client';

import { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Mail, Lock, Chrome } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useGuestGuard } from '@/hooks/useAuthGuard';

const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignInForm = z.infer<typeof signInSchema>;

function SignInContent() {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, googleLogin } = useAuthStore();
  
  // Get the redirect URL from query params
  const redirectTo = searchParams.get('redirect') || '/app';
  
  // Redirect if already authenticated
  useGuestGuard();

  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: SignInForm) => {
    setError(null);
    
    try {
      await login(data.email, data.password);
      
      // Redirect to the original requested URL or default to app
      router.push(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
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
            Welcome back
          </h1>
          <p className="text-[color:var(--color-text-med)]">
            Sign in to your account to continue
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
                          type="password"
                          placeholder="Enter your password"
                          className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
                        />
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
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          </Form>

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

          {/* Sign up link */}
          <div className="text-center mt-6">
            <p className="text-[color:var(--color-text-med)]">
              Don't have an account?{' '}
              <Link 
                href="/auth/signup" 
                className="text-[color:var(--color-brand-primary)] hover:text-[color:var(--color-brand-primary-hover)] font-medium"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignInContent />
    </Suspense>
  );
}
