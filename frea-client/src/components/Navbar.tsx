'use client';

import { useState } from 'react';
import { Menu, X, User, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = async () => {
    try {
      await logout();
      // The logout function will handle the redirect
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[color:var(--color-surface-base)]/80 backdrop-blur-md border-b border-[color:var(--color-surface-divider)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo placeholder */}
            <div className="flex-shrink-0">
              <Link href="/">
                <div className="w-8 h-8 bg-[color:var(--color-brand-primary)] rounded-[var(--radius-lg)]"></div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden sm:block">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-[color:var(--color-text-med)] text-sm">
                    {user?.email}
                  </span>
                  <Link href="/app/settings">
                    <Button variant="outline" size="sm" className="px-3 py-1">
                      <User size={16} className="mr-2" />
                      Settings
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout}
                    className="px-3 py-1 border-[color:var(--color-state-danger)] text-[color:var(--color-state-danger)] hover:bg-[color:var(--color-state-danger-subtle)]"
                  >
                    <LogOut size={16} className="mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link href="/auth/signin">
                  <button className="px-4 py-2 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-[var(--radius-lg)] transition-colors">
                    Sign in
                  </button>
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="sm:hidden">
              <button
                onClick={toggleMenu}
                className="p-2 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-[var(--radius-md)] transition-colors"
                aria-label="Toggle menu"
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[color:var(--color-surface-base)]/95 backdrop-blur-xl"
            onClick={toggleMenu}
          />
          
          {/* Menu content */}
          <div className="relative h-full flex flex-col">
            {/* Close button */}
            <div className="flex justify-end p-4">
              <button
                onClick={toggleMenu}
                className="p-2 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] rounded-[var(--radius-md)] transition-colors"
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 flex flex-col items-center justify-center space-y-8 px-4">
              <Link
                href="/"
                className="text-2xl font-semibold text-[color:var(--color-text-high)] hover:text-[color:var(--color-brand-primary)] transition-colors"
                onClick={toggleMenu}
              >
                Home
              </Link>
              <Link
                href="#"
                className="text-2xl font-semibold text-[color:var(--color-text-high)] hover:text-[color:var(--color-brand-primary)] transition-colors"
                onClick={toggleMenu}
              >
                Features
              </Link>
              <Link
                href="#"
                className="text-2xl font-semibold text-[color:var(--color-text-high)] hover:text-[color:var(--color-brand-primary)] transition-colors"
                onClick={toggleMenu}
              >
                About
              </Link>
              <Link
                href="#"
                className="text-2xl font-semibold text-[color:var(--color-text-high)] hover:text-[color:var(--color-brand-primary)] transition-colors"
                onClick={toggleMenu}
              >
                Contact
              </Link>
            </nav>

            {/* Auth section */}
            <div className="p-4">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-sm text-[color:var(--color-text-med)] mb-2">Signed in as</p>
                    <p className="text-sm font-medium text-[color:var(--color-text-high)]">{user?.email}</p>
                  </div>
                  <Link href="/app/settings" onClick={toggleMenu}>
                    <Button variant="outline" className="w-full">
                      <User size={16} className="mr-2" />
                      Settings
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    onClick={handleLogout}
                    className="w-full border-[color:var(--color-state-danger)] text-[color:var(--color-state-danger)] hover:bg-[color:var(--color-state-danger-subtle)]"
                  >
                    <LogOut size={16} className="mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link href="/auth/signin" onClick={toggleMenu}>
                  <button className="w-full px-6 py-3 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] border border-[color:var(--color-surface-divider)] rounded-[var(--radius-xl)] transition-colors">
                    Sign in
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
