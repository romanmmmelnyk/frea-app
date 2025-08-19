"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    setToasts(prev => [...prev, newToast]);

    // Auto-remove toast after duration
    if (toast.duration !== 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 5000);
    }
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const clearToasts = () => {
    setToasts([]);
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleRemove = () => {
    setIsVisible(false);
    setTimeout(() => onRemove(toast.id), 150);
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle size={20} className="text-[color:var(--color-state-success)]" />;
      case 'error':
        return <AlertCircle size={20} className="text-[color:var(--color-state-danger)]" />;
      case 'warning':
        return <AlertTriangle size={20} className="text-[color:var(--color-state-warning)]" />;
      case 'info':
        return <Info size={20} className="text-[color:var(--color-state-info)]" />;
      default:
        return <Info size={20} className="text-[color:var(--color-state-info)]" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-[color:var(--color-state-success)]/20';
      case 'error':
        return 'border-[color:var(--color-state-danger)]/20';
      case 'warning':
        return 'border-[color:var(--color-state-warning)]/20';
      case 'info':
        return 'border-[color:var(--color-state-info)]/20';
      default:
        return 'border-[color:var(--color-surface-divider)]';
    }
  };

  const getBackgroundColor = () => {
    switch (toast.type) {
      case 'success':
        return 'bg-[color:var(--color-state-success)]/5';
      case 'error':
        return 'bg-[color:var(--color-state-danger)]/5';
      case 'warning':
        return 'bg-[color:var(--color-state-warning)]/5';
      case 'info':
        return 'bg-[color:var(--color-state-info)]/5';
      default:
        return 'bg-[color:var(--color-surface-base)]';
    }
  };

  return (
    <div
      className={cn(
        'transform transition-all duration-150 ease-out',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      )}
    >
      <div
        className={cn(
          'flex items-start gap-3 p-4 rounded-lg border shadow-lg',
          getBackgroundColor(),
          getBorderColor()
        )}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div className="flex-shrink-0 mt-0.5">
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-[color:var(--color-text-high)] mb-1">
            {toast.title}
          </h4>
          {toast.message && (
            <p className="text-sm text-[color:var(--color-text-med)]">
              {toast.message}
            </p>
          )}
          {toast.action && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={toast.action.onClick}
                className="h-7 px-2 text-xs"
              >
                {toast.action.label}
              </Button>
            </div>
          )}
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemove}
          className="flex-shrink-0 h-6 w-6 p-0 hover:bg-[color:var(--color-surface-divider)]"
          aria-label="Dismiss notification"
        >
          <X size={14} />
        </Button>
      </div>
    </div>
  );
}

// Convenience functions for different toast types
export function createToastHelpers() {
  return {
    success: (title: string, message?: string, options?: Partial<Toast>) => {
      // This would be used with the useToast hook
      return { type: 'success' as const, title, message, ...options };
    },
    error: (title: string, message?: string, options?: Partial<Toast>) => {
      return { type: 'error' as const, title, message, ...options };
    },
    warning: (title: string, message?: string, options?: Partial<Toast>) => {
      return { type: 'warning' as const, title, message, ...options };
    },
    info: (title: string, message?: string, options?: Partial<Toast>) => {
      return { type: 'info' as const, title, message, ...options };
    },
  };
}
