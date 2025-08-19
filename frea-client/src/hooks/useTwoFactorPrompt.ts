'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

const TWO_FACTOR_PROMPT_KEY = 'twoFactorPromptLastShown';
const ONE_HOUR_MS = 60 * 60 * 1000; // 1 hour in milliseconds

export function useTwoFactorPrompt() {
  const { user } = useAuthStore();
  const [showPrompt, setShowPrompt] = useState(false);
  const [hasShownPrompt, setHasShownPrompt] = useState(false);

  useEffect(() => {
    // Check if we should show the prompt
    if (
      user && 
      !hasShownPrompt && 
      user.twoFactorSetupRequired &&
      !user.twoFactorEnabled
    ) {
      // Check localStorage for last shown time
      const lastShown = localStorage.getItem(TWO_FACTOR_PROMPT_KEY);
      const now = Date.now();
      
      // Show prompt if:
      // 1. Never shown before, OR
      // 2. Last shown more than 1 hour ago
      const shouldShow = !lastShown || (now - parseInt(lastShown)) > ONE_HOUR_MS;
      
      if (shouldShow) {
        const timer = setTimeout(() => {
          setShowPrompt(true);
          setHasShownPrompt(true);
          // Store the current time
          localStorage.setItem(TWO_FACTOR_PROMPT_KEY, now.toString());
        }, 5000); // 5 second delay

        return () => clearTimeout(timer);
      } else {
        // Mark as shown so we don't check again until next session
        setHasShownPrompt(true);
      }
    }
  }, [user, hasShownPrompt]);

  const dismissPrompt = () => {
    setShowPrompt(false);
  };

  const handleSetup = () => {
    // This will be handled by the modal
    setShowPrompt(false);
  };

  return {
    showPrompt,
    dismissPrompt,
    handleSetup,
  };
}
