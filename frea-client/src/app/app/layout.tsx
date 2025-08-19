'use client';

import { AppSidebar } from '@/components/AppSidebar';
import { AppNavbar } from '@/components/AppNavbar';
import { TwoFactorPrompt } from '@/components/ui/TwoFactorPrompt';
import { useTwoFactorPrompt } from '@/hooks/useTwoFactorPrompt';
import { CommandPaletteProvider } from '@/components/ui/CommandPalette';
import { ToastProvider } from '@/components/ui/Toast';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { showPrompt, dismissPrompt, handleSetup } = useTwoFactorPrompt();

  return (
    <ToastProvider>
      <CommandPaletteProvider>
        <div className="flex h-screen bg-[color:var(--color-surface-base)]">
          <AppSidebar />
          <div className="flex-1 flex flex-col">
            <AppNavbar />
            <main className="flex-1 overflow-auto">
              {children}
            </main>
          </div>
          
          {/* 2FA Prompt - Fixed positioned */}
          <TwoFactorPrompt
            isVisible={showPrompt}
            onDismiss={dismissPrompt}
            onSetup={handleSetup}
          />
        </div>
      </CommandPaletteProvider>
    </ToastProvider>
  );
}
