'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Search, 
  Command, 
  Settings, 
  LogOut,
  Menu,
  X,
  Plus,
  MessageSquare,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/authStore';
import { useCommandPalette } from '@/components/ui/CommandPalette';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function AppNavbar() {
  const { user, logout } = useAuthStore();
  const { open: openCommandPalette } = useCommandPalette();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close user menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/auth/signin');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <>
      {/* Desktop App Navigation */}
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

          {/* User menu with click dropdown */}
          <div className="relative" ref={userMenuRef}>
            <div 
              className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-[color:var(--color-surface-subtle)] cursor-pointer transition-colors"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              <span className="hidden sm:block text-sm font-medium text-[color:var(--color-text-high)]">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}` 
                  : user?.firstName || user?.email || 'User'}
              </span>
              <div className="w-6 h-6 bg-[color:var(--color-brand-primary)] rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-[color:var(--color-brand-primary-on)]">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </span>
              </div>
              <svg 
                className={`w-4 h-4 text-[color:var(--color-text-muted)] transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            
            {/* Click dropdown */}
            {isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-[color:var(--color-surface-elevated)] border border-[color:var(--color-surface-divider)] rounded-lg shadow-xl z-[9999]">
                {/* Arrow pointer */}
                <div className="absolute -top-2 right-4 w-4 h-4 bg-[color:var(--color-surface-elevated)] border-l border-t border-[color:var(--color-surface-divider)] transform rotate-45"></div>
                
                <div className="py-2 relative">
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-[color:var(--color-surface-divider)]">
                    <p className="text-sm font-medium text-[color:var(--color-text-high)]">
                      {user?.firstName || 'User'}
                    </p>
                    <p className="text-xs text-[color:var(--color-text-muted)]">
                      {user?.email || 'user@example.com'}
                    </p>
                  </div>
                  
                  {/* Settings */}
                  <Link href="/app/settings">
                    <div 
                      className="px-4 py-2 hover:bg-[color:var(--color-surface-subtle)] cursor-pointer transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <div className="flex items-center space-x-2">
                        <Settings size={14} className="text-[color:var(--color-text-muted)]" />
                        <span className="text-sm text-[color:var(--color-text-high)]">Settings</span>
                      </div>
                    </div>
                  </Link>
                  
                  {/* Sign out */}
                  <div 
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="px-4 py-2 hover:bg-[color:var(--color-surface-subtle)] cursor-pointer border-t border-[color:var(--color-surface-divider)] transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <LogOut size={14} className="text-[color:var(--color-state-danger)]" />
                      <span className="text-sm text-[color:var(--color-text-high)]">Sign out</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="lg:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMobileMenu}
            className="h-10 w-10 p-0"
          >
            <Menu size={20} />
          </Button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[color:var(--color-surface-base)]/80 backdrop-blur-sm"
            onClick={toggleMobileMenu}
          />
          
          {/* Menu content */}
          <div className="absolute right-0 top-0 h-full w-80 bg-[color:var(--color-surface-elevated)] border-l border-[color:var(--color-surface-divider)] shadow-[var(--shadow-lg)]">
            <div className="p-4">
              {/* Close button */}
              <div className="flex justify-end mb-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleMobileMenu}
                  className="h-8 w-8 p-0"
                >
                  <X size={20} />
                </Button>
              </div>

              {/* User info */}
              <div className="mb-6 p-4 bg-[color:var(--color-surface-subtle)] rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-[color:var(--color-brand-primary)] rounded-full flex items-center justify-center">
                    <span className="text-lg font-semibold text-[color:var(--color-brand-primary-on)]">
                      {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-[color:var(--color-text-high)]">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user?.firstName || 'User'}
                    </p>
                    <p className="text-sm text-[color:var(--color-text-muted)]">
                      {user?.email || 'user@example.com'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mobile navigation */}
              <div className="space-y-2">
                {/* New Chat Button */}
                <Link href="/app/new-chat" onClick={toggleMobileMenu}>
                  <Button className="w-full justify-start bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)]">
                    <Plus size={16} className="mr-3" />
                    New Chat
                  </Button>
                </Link>

                {/* Recent Chats */}
                <Link href="/app/chats" onClick={toggleMobileMenu}>
                  <Button variant="ghost" className="w-full justify-start">
                    <MessageSquare size={16} className="mr-3" />
                    Recent Chats
                  </Button>
                </Link>

                {/* Settings */}
                <Link href="/app/settings" onClick={toggleMobileMenu}>
                  <Button variant="ghost" className="w-full justify-start">
                    <Settings size={16} className="mr-3" />
                    Settings
                  </Button>
                </Link>

                {/* Billing */}
                <Link href="/app/billing" onClick={toggleMobileMenu}>
                  <Button variant="ghost" className="w-full justify-start">
                    <CreditCard size={16} className="mr-3" />
                    Billing
                  </Button>
                </Link>
                
                {/* Sign Out */}
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="w-full border-[color:var(--color-state-danger)] text-[color:var(--color-state-danger)] hover:bg-[color:var(--color-state-danger-subtle)]"
                >
                  <LogOut size={16} className="mr-3" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
