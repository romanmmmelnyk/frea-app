'use client';

import { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Plus, 
  CreditCard, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  ChevronDown,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useSession } from '@/hooks/useSession';
import { useChatStore } from '@/stores/chatStore';
import { getRelativeTime } from '@/lib/dateUtils';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

export function AppSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);
  const { user } = useSession();
  const { chats, activeChatId, loadChats, isInitialized } = useChatStore();
  const router = useRouter();
  const pathname = usePathname();

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);
  const toggleSettings = () => setIsSettingsExpanded(!isSettingsExpanded);

  // Load chats from backend when component mounts
  useEffect(() => {
    if (user && !isInitialized) {
      loadChats();
    }
  }, [user, isInitialized, loadChats]);

  // Ensure sidebar is expanded on desktop by default
  useEffect(() => {
    if (window.innerWidth >= 1024) { // lg breakpoint
      setIsCollapsed(false);
    }
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsCollapsed(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getAvatarUrl = (avatar: string) => {
    // If it's a full URL, use it directly
    if (avatar.startsWith('http')) {
      return avatar;
    }
    // Otherwise, construct the URL from the backend
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/uploads/avatars/${avatar}`;
  };

  const SidebarContent = () => (
    <>
      {/* App Logo/Brand */}
      <div className="p-3 lg:p-6 border-b border-[color:var(--color-surface-divider)]">
        <div className="flex items-center justify-center lg:justify-start">
          <div className="w-8 h-8 lg:w-10 lg:h-10 bg-[color:var(--color-brand-primary)] rounded-xl flex items-center justify-center">
            <span className="text-sm lg:text-lg font-bold text-[color:var(--color-brand-primary-on)]">
              F
            </span>
          </div>
          {!isCollapsed && (
            <div className="ml-4">
              <p className="text-lg font-bold text-[color:var(--color-text-high)]">
                FREA
              </p>
              <p className="text-sm text-[color:var(--color-text-muted)]">
                Property AI
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Button - More Prominent */}
      <div className="p-3 lg:p-6 border-b border-[color:var(--color-surface-divider)]">
        <Link href="/app/new-chat">
          <Button
            className="w-full h-9 lg:h-11 bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)] font-semibold text-sm lg:text-base rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus size={16} className="lg:w-[18px] lg:h-[18px] mr-0 lg:mr-2" />
            {!isCollapsed && "New Chat"}
          </Button>
        </Link>
      </div>

      {/* Chats Section */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-3 lg:p-6 border-b border-[color:var(--color-surface-divider)]">
          <h3 className={`text-xs font-medium text-[color:var(--color-text-muted)] uppercase tracking-wider ${isCollapsed ? 'text-center' : ''}`}>
            {!isCollapsed && "Recent Chats"}
          </h3>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-2 lg:p-3 space-y-1">
            {chats.length === 0 ? (
              <div className={`text-center py-6 lg:py-8 ${isCollapsed ? 'px-1' : 'px-4'}`}>
                {!isCollapsed && (
                  <>
                    <MessageSquare size={20} className="lg:w-6 lg:h-6 mx-auto mb-2 text-[color:var(--color-text-muted)]" />
                    <p className="text-xs text-[color:var(--color-text-muted)]">No chats yet</p>
                    <p className="text-xs text-[color:var(--color-text-muted)]">Start your first chat</p>
                  </>
                )}
              </div>
            ) : (
              chats.map((chat) => (
                <div 
                  key={chat.id} 
                  className={cn(
                    "flex items-center gap-2 lg:gap-3 p-2 lg:p-3 rounded-lg cursor-pointer transition-colors hover:bg-[color:var(--color-surface-subtle)]",
                    activeChatId === chat.id && pathname.startsWith('/app/chats/') && "bg-[color:var(--color-surface-subtle)]"
                  )}
                  onClick={() => router.push(`/app/chats/${chat.id}`)}
                >
                  <div className="flex-shrink-0 w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-[color:var(--color-brand-primary)]/12 flex items-center justify-center">
                    <MessageSquare className="w-3 h-3 lg:w-4 lg:h-4 text-[color:var(--color-brand-primary)]" />
                  </div>
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-xs lg:text-sm font-medium">{chat.formattedAddress.split(',')[0]}</div>
                      <div className="truncate text-xs text-[color:var(--color-text-muted)]">
                        {chat.city} • {getRelativeTime(chat.updatedAt)}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* User Profile Section */}
      {user && (
        <div className="border-t border-[color:var(--color-surface-divider)]">
          <div className="p-3 lg:p-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full overflow-hidden bg-[color:var(--color-surface-subtle)] border border-[color:var(--color-surface-divider)]">
                  {user.avatar ? (
                    <img
                      src={getAvatarUrl(user.avatar)}
                      alt="User avatar"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  {(!user.avatar) && (
                    <div className="w-full h-full flex items-center justify-center">
                      <User size={16} className="lg:w-5 lg:h-5 text-[color:var(--color-text-muted)]" />
                    </div>
                  )}
                </div>
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <div className="truncate text-sm font-medium text-[color:var(--color-text-high)]">
                    {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email}
                  </div>
                  <div className="truncate text-xs text-[color:var(--color-text-muted)]">
                    {user.email}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Section - At Bottom */}
      <div className="border-t border-[color:var(--color-surface-divider)]">
        <div className="p-2 lg:p-3">
          {!isCollapsed ? (
            <div>
              <Button
                variant="ghost"
                onClick={toggleSettings}
                className="w-full justify-between h-10 lg:h-12 px-2 lg:px-3 text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] hover:text-[color:var(--color-text-high)] rounded-lg"
              >
                <div className="flex items-center">
                  <Settings size={16} className="lg:w-[18px] lg:h-[18px] flex-shrink-0" />
                  <span className="ml-2 lg:ml-3 text-xs lg:text-sm font-medium">Settings</span>
                </div>
                <ChevronDown 
                  size={14} 
                  className={`lg:w-4 lg:h-4 transition-transform duration-200 ${isSettingsExpanded ? 'rotate-180' : ''}`} 
                />
              </Button>
              
              {isSettingsExpanded && (
                <div className="mt-1 space-y-1">
                  <Link href="/app/settings">
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-8 lg:h-10 px-2 lg:px-3 pl-6 lg:pl-9 text-[color:var(--color-text-med)] hover:bg-[color:var(--color-surface-subtle)] hover:text-[color:var(--color-text-high)] rounded-lg text-xs lg:text-sm"
                    >
                      Account
                    </Button>
                  </Link>
                  <Link href="/app/billing">
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-8 lg:h-10 px-2 lg:px-3 pl-6 lg:pl-9 text-[color:var(--color-text-med)] hover:bg-[color:var(--color-surface-subtle)] hover:text-[color:var(--color-text-high)] rounded-lg text-xs lg:text-sm"
                    >
                      <CreditCard size={14} className="lg:w-4 lg:h-4 mr-2" />
                      Billing
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <Link href="/app/settings">
                <Button
                  variant="ghost"
                  className="w-full justify-center h-8 lg:h-10 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)]"
                  title="Settings"
                >
                  <Settings size={16} className="lg:w-[18px] lg:h-[18px]" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Collapse button */}
      <div className="p-2 lg:p-4 border-t border-[color:var(--color-surface-divider)]">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="w-full justify-center h-8 lg:h-10 text-[color:var(--color-text-muted)] hover:text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)]"
        >
          {isCollapsed ? <ChevronRight size={14} className="lg:w-4 lg:h-4" /> : <ChevronLeft size={14} className="lg:w-4 lg:h-4" />}
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar Only */}
      <div className={`hidden lg:flex flex-col bg-[color:var(--color-surface-elevated)] border-r border-[color:var(--color-surface-divider)] transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-80'
      }`}>
        <SidebarContent />
      </div>
    </>
  );
}