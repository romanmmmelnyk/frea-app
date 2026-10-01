'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

const TWO_FACTOR_PROMPT_KEY = 'twoFactorPromptLastShown';
const ONE_HOUR_MS = 60 * 60 * 1000;

export function useTwoFactorPrompt() {
  const { user } = useAuthStore();
  const [showPrompt, setShowPrompt] = useState(false);
  const [hasShownPrompt, setHasShownPrompt] = useState(false);

  useEffect(() => {
    if (
      user && 
      !hasShownPrompt && 
      user.twoFactorSetupRequired &&
      !user.twoFactorEnabled
    ) {
      const lastShown = localStorage.getItem(TWO_FACTOR_PROMPT_KEY);
      const now = Date.now();
      
      const shouldShow = !lastShown || (now - parseInt(lastShown)) > ONE_HOUR_MS;
      
      if (shouldShow) {
        const timer = setTimeout(() => {
          setShowPrompt(true);
          setHasShownPrompt(true);
          localStorage.setItem(TWO_FACTOR_PROMPT_KEY, now.toString());
        }, 5000);

        return () => clearTimeout(timer);
      } else {
        setHasShownPrompt(true);
      }
    }
  }, [user, hasShownPrompt]);

  const dismissPrompt = () => {
    setShowPrompt(false);
  };

  const handleSetup = () => {
    setShowPrompt(false);
  };

  return {
    showPrompt,
    dismissPrompt,
    handleSetup,
  };
}
