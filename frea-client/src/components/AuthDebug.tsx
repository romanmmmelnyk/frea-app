'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { RefreshCw, Bug, Trash2, User, Shield, AlertTriangle } from 'lucide-react';

export function AuthDebug() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    isInitialized, 
    error, 
    accessToken,
    forceReset,
    manualRefresh,
    clearError
  } = useAuthStore();

  const handleForceReset = () => {
    if (confirm('Are you sure you want to force reset the auth state? This will log you out and clear all data.')) {
      forceReset();
    }
  };

  const handleManualRefresh = async () => {
    try {
      await manualRefresh();
    } catch (error) {
      console.error('Manual refresh failed:', error);
    }
  };

  if (!isExpanded) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsExpanded(true)}
          size="sm"
          variant="outline"
          className="bg-[color:var(--color-surface-elevated)] border-[color:var(--color-surface-divider)]"
        >
          <Bug size={16} className="mr-2" />
          Debug Auth
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-h-96 overflow-y-auto bg-[color:var(--color-surface-elevated)] border border-[color:var(--color-surface-divider)] rounded-lg shadow-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[color:var(--color-text-high)] flex items-center">
          <Bug size={16} className="mr-2" />
          Authentication Debug
        </h3>
        <Button
          onClick={() => setIsExpanded(false)}
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
        >
          ×
        </Button>
      </div>

      <div className="space-y-3 text-xs">
        {/* Status Indicators */}
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-2 rounded border ${
            isAuthenticated 
              ? 'bg-[color:var(--color-state-success-subtle)] border-[color:var(--color-state-success)]' 
              : 'bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)]'
          }`}>
            <div className="flex items-center">
              <Shield size={12} className="mr-1" />
              <span className={isAuthenticated ? 'text-[color:var(--color-state-success)]' : 'text-[color:var(--color-text-muted)]'}>
                {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
              </span>
            </div>
          </div>
          
          <div className={`p-2 rounded border ${
            isLoading 
              ? 'bg-[color:var(--color-state-warning-subtle)] border-[color:var(--color-state-warning)]' 
              : 'bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)]'
          }`}>
            <div className="flex items-center">
              <RefreshCw size={12} className="mr-1" />
              <span className={isLoading ? 'text-[color:var(--color-state-warning)]' : 'text-[color:var(--color-text-muted)]'}>
                {isLoading ? 'Loading' : 'Ready'}
              </span>
            </div>
          </div>
        </div>

        {/* User Info */}
        {user && (
          <div className="p-2 bg-[color:var(--color-surface-subtle)] rounded border border-[color:var(--color-surface-divider)]">
            <div className="flex items-center mb-1">
              <User size={12} className="mr-1" />
              <span className="font-medium">User Info</span>
            </div>
            <div className="text-[color:var(--color-text-muted)]">
              <div>ID: {user.id}</div>
              <div>Email: {user.email}</div>
              {user.firstName && user.lastName && (
                <div>Name: {user.firstName} {user.lastName}</div>
              )}
              {user.firstName && !user.lastName && (
                <div>First Name: {user.firstName}</div>
              )}
              {!user.firstName && user.lastName && (
                <div>Last Name: {user.lastName}</div>
              )}
              {!user.firstName && !user.lastName && (
                <div>Name: Not set</div>
              )}
            </div>
          </div>
        )}

        {/* Token Info */}
        <div className="p-2 bg-[color:var(--color-surface-subtle)] rounded border border-[color:var(--color-surface-divider)]">
          <div className="font-medium mb-1">Access Token</div>
          <div className="text-[color:var(--color-text-muted)] break-all">
            {accessToken ? (
              <span className="text-[color:var(--color-state-success)]">
                ✅ {accessToken.substring(0, 20)}...
              </span>
            ) : (
              <span className="text-[color:var(--color-text-muted)]">❌ None</span>
            )}
          </div>
        </div>

        {/* Initialization Status */}
        <div className="p-2 bg-[color:var(--color-surface-subtle)] rounded border border-[color:var(--color-surface-divider)]">
          <div className="font-medium mb-1">Initialization</div>
          <div className="text-[color:var(--color-text-muted)]">
            Status: {isInitialized ? '✅ Complete' : '⏳ In Progress'}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-2 bg-[color:var(--color-state-danger-subtle)] rounded border border-[color:var(--color-state-danger)]">
            <div className="flex items-center mb-1">
              <AlertTriangle size={12} className="mr-1 text-[color:var(--color-state-danger)]" />
              <span className="font-medium text-[color:var(--color-state-danger)]">Error</span>
            </div>
            <div className="text-[color:var(--color-state-danger)] text-xs break-words">
              {error}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <Button
            onClick={handleManualRefresh}
            size="sm"
            variant="outline"
            className="w-full text-xs"
            disabled={isLoading}
          >
            <RefreshCw size={12} className="mr-1" />
            Manual Refresh
          </Button>
          
          <Button
            onClick={clearError}
            size="sm"
            variant="outline"
            className="w-full text-xs"
            disabled={!error}
          >
            Clear Error
          </Button>
          
          <Button
            onClick={handleForceReset}
            size="sm"
            variant="outline"
            className="w-full text-xs border-[color:var(--color-state-danger)] text-[color:var(--color-state-danger)] hover:bg-[color:var(--color-state-danger-subtle)]"
          >
            <Trash2 size={12} className="mr-1" />
            Force Reset
          </Button>
        </div>

        {/* Local Storage Info */}
        <div className="p-2 bg-[color:var(--color-surface-subtle)] rounded border border-[color:var(--color-surface-divider)]">
          <div className="font-medium mb-1">Local Storage</div>
          <div className="text-[color:var(--color-text-muted)] text-xs">
            <div>Auth Storage: {localStorage.getItem('auth-storage') ? '✅ Present' : '❌ Missing'}</div>
            <div>Access Token: {localStorage.getItem('accessToken') ? '✅ Present' : '❌ Missing'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
