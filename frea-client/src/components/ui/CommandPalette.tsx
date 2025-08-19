"use client";

import { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode } from 'react';
import { Search, MessageSquare, Plus, MapPin, X, Command } from 'lucide-react';
import { Button } from './button';
import { useRouter } from 'next/navigation';

interface CommandItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  action: () => void;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

// Context for managing command palette state
interface CommandPaletteContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextType | undefined>(undefined);

export function useCommandPalette() {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error('useCommandPalette must be used within a CommandPaletteProvider');
  }
  return context;
}

interface CommandPaletteProviderProps {
  children: ReactNode;
}

export function CommandPaletteProvider({ children }: CommandPaletteProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);
  const toggle = () => setIsOpen(!isOpen);

  // Handle Cmd+K shortcut globally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [toggle]);

  return (
    <CommandPaletteContext.Provider value={{ isOpen, open, close, toggle }}>
      {children}
      <CommandPalette isOpen={isOpen} onClose={close} />
    </CommandPaletteContext.Provider>
  );
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filteredItems, setFilteredItems] = useState<CommandItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Memoize command items to prevent infinite re-renders
  const commandItems = useCallback(() => [
    {
      id: 'new-chat',
      title: 'New Chat',
      description: 'Start a new conversation',
      icon: Plus,
      action: () => {
        router.push('/app/new-chat');
        onClose();
      },
      keywords: ['new', 'chat', 'conversation', 'start', 'begin']
    },
    {
      id: 'find-chat',
      title: 'Find Chat',
      description: 'Search through your chat history',
      icon: Search,
      action: () => {
        router.push('/app/chats');
        onClose();
      },
      keywords: ['find', 'search', 'chat', 'history', 'previous']
    },
    {
      id: 'address-picker',
      title: 'Open Address Picker',
      description: 'Select a location or address',
      icon: MapPin,
      action: () => {
        // This would open the address picker modal
        // For now, we'll navigate to a demo page
        router.push('/app');
        onClose();
      },
      keywords: ['address', 'location', 'pick', 'select', 'map', 'place']
    }
  ], [router, onClose]);

  // Filter items based on query
  useEffect(() => {
    const items = commandItems();
    
    if (!query.trim()) {
      setFilteredItems(items);
      setSelectedIndex(0);
      return;
    }

    const filtered = items.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.keywords.some(keyword => 
        keyword.toLowerCase().includes(query.toLowerCase())
      )
    );
    
    setFilteredItems(filtered);
    setSelectedIndex(0);
  }, [query, commandItems]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
        }
        break;
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
    }
  }, [isOpen, selectedIndex, filteredItems, onClose]);



  // Handle command palette specific keyboard events
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Initialize filtered items and focus input when opened
  useEffect(() => {
    if (isOpen) {
      if (inputRef.current) {
        inputRef.current.focus();
      }
      setQuery('');
      setSelectedIndex(0);
      setFilteredItems(commandItems());
    }
  }, [isOpen, commandItems]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Command Palette */}
      <div className="flex min-h-full items-start justify-center p-4 pt-[20vh]">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-xl shadow-2xl border border-[color:var(--color-surface-divider)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-[color:var(--color-surface-divider)]">
              <div className="flex items-center gap-2 text-[color:var(--color-text-muted)]">
                <Command size={16} />
                <span className="text-sm font-medium">Command Palette</span>
              </div>
              <div className="flex items-center gap-1 ml-auto text-xs text-[color:var(--color-text-muted)]">
                <kbd className="px-2 py-1 bg-[color:var(--color-surface-subtle)] rounded border border-[color:var(--color-surface-divider)]">
                  ⌘K
                </kbd>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
                aria-label="Close command palette"
              >
                <X size={16} />
              </Button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-[color:var(--color-surface-divider)]">
              <div className="relative">
                <Search 
                  size={20} 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[color:var(--color-text-muted)]" 
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search commands..."
                  className="w-full pl-10 pr-4 py-3 bg-[color:var(--color-surface-subtle)] border border-[color:var(--color-surface-divider)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent text-[color:var(--color-text-high)] placeholder-[color:var(--color-text-muted)]"
                  aria-label="Search commands"
                />
              </div>
            </div>

            {/* Command List */}
            <div className="max-h-96 overflow-y-auto">
              {filteredItems.length === 0 ? (
                <div className="p-8 text-center text-[color:var(--color-text-muted)]">
                  <Search size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">No commands found</p>
                  <p className="text-sm">Try adjusting your search terms</p>
                </div>
              ) : (
                <div className="py-2">
                  {filteredItems.map((item, index) => (
                    <button
                      key={item.id}
                      onClick={item.action}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[color:var(--color-surface-subtle)] transition-colors ${
                        index === selectedIndex ? 'bg-[color:var(--color-surface-subtle)]' : ''
                      }`}
                      aria-selected={index === selectedIndex}
                      role="option"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        index === selectedIndex 
                          ? 'bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)]' 
                          : 'bg-[color:var(--color-surface-subtle)] text-[color:var(--color-text-med)]'
                      }`}>
                        <item.icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-[color:var(--color-text-high)] mb-1">
                          {item.title}
                        </div>
                        <div className="text-sm text-[color:var(--color-text-med)] truncate">
                          {item.description}
                        </div>
                      </div>
                      {index === selectedIndex && (
                        <div className="text-xs text-[color:var(--color-text-muted)]">
                          Press Enter
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-[color:var(--color-surface-subtle)] border-t border-[color:var(--color-surface-divider)]">
              <div className="flex items-center justify-between text-xs text-[color:var(--color-text-muted)]">
                <div className="flex items-center gap-4">
                  <span>↑↓ Navigate</span>
                  <span>↵ Select</span>
                  <span>Esc Close</span>
                </div>
                <span>{filteredItems.length} command{filteredItems.length !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
