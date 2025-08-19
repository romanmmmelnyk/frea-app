'use client';

import { Bell, Search, User, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSession } from '@/hooks/useSession';
import { useCommandPalette } from '@/components/ui/CommandPalette';
import Link from 'next/link';

export function AppHeader() {
  const { user } = useSession();
  const { open: openCommandPalette } = useCommandPalette();

  return (
    <header className="h-16 border-b border-[color:var(--color-surface-divider)] bg-[color:var(--color-surface-elevated)] px-6 flex items-center justify-between">
      {/* Search bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" />
          <Input
            type="text"
            placeholder="Search chats, insights..."
            className="pl-10 bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-brand-primary)] focus:ring-[color:var(--color-brand-primary)]"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={openCommandPalette}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)]"
            aria-label="Open command palette"
          >
            <Command size={14} />
          </Button>
        </div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center space-x-3">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)]"
        >
          <Bell size={20} />
        </Button>

        {/* User menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="h-10 px-3 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)]"
          >
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-[color:var(--color-brand-primary)] rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-[color:var(--color-brand-primary-on)]">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <span className="hidden sm:block text-sm font-medium">
                {user?.name || 'User'}
              </span>
              <User size={16} className="text-[color:var(--color-text-muted)]" />
            </div>
          </Button>
        </div>

        {/* Sign out */}
        <Link href="/auth/signin">
          <Button
            variant="outline"
            size="sm"
            className="h-10 border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)]"
          >
            Sign out
          </Button>
        </Link>
      </div>
    </header>
  );
}
