'use client';

import { useAuthStore } from '@/stores/authStore';
import { Shield, User, AlertTriangle, RefreshCw } from 'lucide-react';

export function AuthStatus() {
  const { user, isAuthenticated, isLoading, isInitialized, error } = useAuthStore();

  if (!isInitialized) {
    return (
      <div className="p-4 bg-[color:var(--color-surface-subtle)] rounded-lg border border-[color:var(--color-surface-divider)]">
        <div className="flex items-center space-x-2">
          <RefreshCw size={16} className="animate-spin text-[color:var(--color-text-muted)]" />
          <span className="text-sm text-[color:var(--color-text-muted)]">Initializing authentication...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-[color:var(--color-state-danger-subtle)] rounded-lg border border-[color:var(--color-state-danger)]">
        <div className="flex items-center space-x-2">
          <AlertTriangle size={16} className="text-[color:var(--color-state-danger)]" />
          <span className="text-sm text-[color:var(--color-state-danger)]">Auth Error: {error}</span>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 bg-[color:var(--color-surface-subtle)] rounded-lg border border-[color:var(--color-surface-divider)]">
        <div className="flex items-center space-x-2">
          <RefreshCw size={16} className="animate-spin text-[color:var(--color-text-muted)]" />
          <span className="text-sm text-[color:var(--color-text-muted)]">Loading...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return (
      <div className="p-4 bg-[color:var(--color-state-success-subtle)] rounded-lg border border-[color:var(--color-state-success)]">
        <div className="flex items-center space-x-2">
          <Shield size={16} className="text-[color:var(--color-state-success)]" />
          <span className="text-sm text-[color:var(--color-state-success)]">Authenticated as {user.email}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-[color:var(--color-surface-subtle)] rounded-lg border border-[color:var(--color-surface-divider)]">
      <div className="flex items-center space-x-2">
        <User size={16} className="text-[color:var(--color-text-muted)]" />
        <span className="text-sm text-[color:var(--color-text-muted)]">Not authenticated</span>
      </div>
    </div>
  );
}
