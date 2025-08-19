"use client";

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { chatService, BackendChat, BackendMessage, CreateChatRequest, AddMessageRequest } from '@/lib/chatService';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface Chat {
  id: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  postcode: string;
  city: string;
  country: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

interface ChatStore {
  chats: Chat[];
  activeChatId: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  useBackend: boolean;
  
  // Chat management
  createChat: (addressData: {
    formattedAddress: string;
    lat: number;
    lng: number;
    postcode: string;
    city: string;
    country: string;
  }) => Promise<Chat>;
  
  getChat: (id: string) => Chat | undefined;
  setActiveChat: (id: string) => void;
  deleteChat: (id: string) => Promise<void>;
  
  // Message management
  addMessage: (chatId: string, message: Omit<Message, 'id' | 'timestamp'>) => Promise<Message>;
  updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => Promise<void>;
  clearMessages: (chatId: string) => Promise<void>;
  
  // Backend integration
  sendMessage: (chatId: string, content: string) => Promise<void>;
  
  // Data synchronization
  loadChats: () => Promise<void>;
  loadChat: (chatId: string) => Promise<void>;
  syncChat: (chatId: string) => Promise<void>;
  
  // Fallback management
  retryBackendConnection: () => Promise<void>;
  switchToLocalStorage: () => void;
}

// Thinking messages for property analysis
const THINKING_MESSAGES = [
  "🔍 Analyzing property data...",
  "📊 Calculating ROI and yield potential...",
  "🏘️ Checking local market trends...",
  "🚔 Reviewing crime statistics...",
  "🚇 Analyzing transport connections...",
  "🏫 Checking school ratings...",
  "💰 Assessing property values...",
  "🌳 Evaluating neighborhood quality...",
  "📈 Reviewing price history...",
  "🏥 Checking nearby amenities...",
  "📱 Gathering local insights...",
  "🎯 Calculating investment metrics...",
  "🏠 Analyzing property type data...",
  "📊 Processing market analytics...",
  "🔐 Checking safety ratings...",
  "🚌 Mapping transport routes...",
  "📚 Researching area statistics...",
  "💡 Generating investment insights...",
  "🏗️ Analyzing construction data...",
  "📋 Compiling property report...",
  "🏦 Checking mortgage rates...",
  "📊 Analyzing rental demand...",
  "🏘️ Comparing with similar properties...",
  "🚶 Checking walkability scores...",
  "🌍 Analyzing demographic data...",
  "📱 Checking broadband speeds...",
  "🏠 Reviewing property condition...",
  "💰 Calculating stamp duty...",
  "📊 Analyzing capital appreciation...",
  "🏘️ Checking planning permissions...",
  "🚇 Mapping commute times...",
  "🏫 Reviewing catchment areas...",
  "🌳 Checking green spaces...",
  "🏥 Analyzing healthcare access...",
  "📊 Processing financial projections...",
  "🎯 Finalizing investment analysis..."
];

function getRandomThinkingMessage(): string {
  return THINKING_MESSAGES[Math.floor(Math.random() * THINKING_MESSAGES.length)];
}

// Helper function to convert backend chat to frontend chat
function backendChatToFrontend(backendChat: BackendChat): Chat {
  return {
    ...backendChat,
    createdAt: new Date(backendChat.createdAt),
    updatedAt: new Date(backendChat.updatedAt),
    messages: backendChat.messages.map(msg => ({
      ...msg,
      timestamp: new Date(msg.timestamp),
    })),
  };
}

// Helper function to convert frontend message to backend message
function frontendMessageToBackend(message: Omit<Message, 'id' | 'timestamp'>): Omit<AddMessageRequest, 'chatId'> {
  return {
    role: message.role,
    content: message.content,
    isStreaming: message.isStreaming,
  };
}

// Generate local IDs for fallback storage
function generateLocalId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,
      isLoading: false,
      isInitialized: false,
      useBackend: true,
      
      createChat: async (addressData) => {
        try {
          set({ isLoading: true });
          
          if (get().useBackend) {
            try {
              // Try backend first
              const backendChat = await chatService.createChat(addressData as CreateChatRequest);
              const newChat = backendChatToFrontend(backendChat);
              
              set((state) => ({
                chats: [newChat, ...state.chats],
                activeChatId: newChat.id,
              }));
              
              return newChat;
            } catch (error) {
              console.warn('Backend chat creation failed, falling back to localStorage:', error);
              set({ useBackend: false });
              // Fall through to localStorage
            }
          }
          
          // Fallback to localStorage
          const newChat: Chat = {
            id: generateLocalId('chat'),
            ...addressData,
            messages: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => ({
            chats: [newChat, ...state.chats],
            activeChatId: newChat.id,
          }));
          
          return newChat;
        } catch (error) {
          console.error('Failed to create chat:', error);
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },
      
      getChat: (id) => {
        return get().chats.find(chat => chat.id === id);
      },
      
      setActiveChat: (id) => {
        set({ activeChatId: id });
      },
      
      deleteChat: async (id) => {
        try {
          set({ isLoading: true });
          
          if (get().useBackend) {
            try {
              await chatService.deleteChat(id);
            } catch (error) {
              console.warn('Backend chat deletion failed, continuing with local deletion:', error);
            }
          }
          
          // Remove from local state
          set((state) => ({
            chats: state.chats.filter(chat => chat.id !== id),
            activeChatId: state.activeChatId === id ? null : state.activeChatId,
          }));
        } catch (error) {
          console.error('Failed to delete chat:', error);
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },
      
      addMessage: async (chatId, message) => {
        try {
          // Try backend first if available
          if (get().useBackend) {
            try {
              const backendMessage = await chatService.addMessage({
                chatId,
                ...frontendMessageToBackend(message),
              });
              
              const newMessage: Message = {
                ...backendMessage,
                timestamp: new Date(backendMessage.timestamp),
              };
              
              // Update local state
              set((state) => ({
                chats: state.chats.map(chat => 
                  chat.id === chatId 
                    ? { 
                        ...chat, 
                        messages: [...chat.messages, newMessage],
                        updatedAt: new Date()
                      }
                    : chat
                ),
              }));
              
              return newMessage;
            } catch (error) {
              console.warn('Backend message addition failed, falling back to localStorage:', error);
              set({ useBackend: false });
            }
          }
          
          // Fallback to localStorage
          const newMessage: Message = {
            ...message,
            id: generateLocalId('msg'),
            timestamp: new Date(),
          };
          
          // Update local state
          set((state) => ({
            chats: state.chats.map(chat => 
              chat.id === chatId 
                ? { 
                    ...chat, 
                    messages: [...chat.messages, newMessage],
                    updatedAt: new Date()
                  }
                : chat
            ),
          }));
          
          return newMessage;
        } catch (error) {
          console.error('Failed to add message:', error);
          throw error;
        }
      },
      
      updateMessage: async (chatId, messageId, updates) => {
        try {
          if (get().useBackend) {
            try {
              // Convert updates to backend format (Date -> string)
              const backendUpdates: Partial<BackendMessage> = {};
              if (updates.role) backendUpdates.role = updates.role;
              if (updates.content) backendUpdates.content = updates.content;
              if (updates.isStreaming !== undefined) backendUpdates.isStreaming = updates.isStreaming;
              if (updates.timestamp) backendUpdates.timestamp = updates.timestamp.toISOString();
              
              await chatService.updateMessage(chatId, messageId, backendUpdates);
            } catch (error) {
              console.warn('Backend message update failed, continuing with local update:', error);
            }
          }
          
          // Update local state
          set((state) => ({
            chats: state.chats.map(chat => 
              chat.id === chatId 
                ? { 
                    ...chat, 
                    messages: chat.messages.map(msg => 
                      msg.id === messageId 
                        ? { ...msg, ...updates }
                        : msg
                    ),
                    updatedAt: new Date()
                  }
                : chat
            ),
          }));
        } catch (error) {
          console.error('Failed to update message:', error);
          throw error;
        }
      },
      
      clearMessages: async (chatId) => {
        try {
          // Clear messages on backend (this would need a backend endpoint)
          // For now, we'll just update local state
          set((state) => ({
            chats: state.chats.map(chat => 
              chat.id === chatId 
                ? { ...chat, messages: [], updatedAt: new Date() }
                : chat
            ),
          }));
        } catch (error) {
          console.error('Failed to clear messages:', error);
          throw error;
        }
      },
      
      sendMessage: async (chatId, content) => {
        const chat = get().chats.find(c => c.id === chatId);
        if (!chat) return;
        
        set({ isLoading: true });
        
        try {
          console.log('📝 Adding user message...');
          // Add user message
          await get().addMessage(chatId, {
            role: 'user',
            content,
          });
          
          console.log('🤖 Adding assistant message placeholder...');
          // Add assistant message placeholder with thinking message
          const assistantMessage = await get().addMessage(chatId, {
            role: 'assistant',
            content: getRandomThinkingMessage(),
            isStreaming: true,
          });
          
          // Start thinking message rotation
          let thinkingIndex = 0;
          const thinkingInterval = setInterval(() => {
            const currentChat = get().chats.find(c => c.id === chatId);
            const currentAssistantMessage = currentChat?.messages.find(m => 
              m.id === assistantMessage.id && m.isStreaming
            );
            
            if (currentAssistantMessage) {
              thinkingIndex = (thinkingIndex + 1) % THINKING_MESSAGES.length;
              get().updateMessage(chatId, assistantMessage.id, {
                content: THINKING_MESSAGES[thinkingIndex],
              });
            }
          }, 2000); // Change message every 2 seconds
          
          // Prepare request data for backend
          const requestData = {
            address: chat.formattedAddress.split(',')[0], // Extract street address
            postcode: chat.postcode,
            city: chat.city,
            country: chat.country,
            userQuery: content,
          };
          
          console.log('📤 Calling backend...');
          // Call backend via chat service
          const response = await chatService.sendMessage(requestData);
          console.log('✅ Backend response received:', response);
          
          // Clear the thinking interval
          clearInterval(thinkingInterval);
          
          // Update the assistant message with the response
          await get().updateMessage(chatId, assistantMessage.id, {
            content: response.text,
            isStreaming: false,
          });
          
          console.log('✅ Assistant message updated successfully');
          
        } catch (error) {
          console.error('Error sending message:', error);
          
          // Determine error message based on error type
          let errorMessage = 'Sorry, I encountered an error while processing your request. Please try again.';
          
          if (error instanceof Error) {
            if (error.message.includes('No access token available')) {
              errorMessage = 'Your session has expired. Please refresh the page and try again.';
            } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
              errorMessage = 'Authentication failed. Please refresh the page and try again.';
            } else if (error.message.includes('Failed to fetch')) {
              errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
            }
          }
          
          // Find and update the assistant message with error
          const currentChat = get().chats.find(c => c.id === chatId);
          const assistantMessage = currentChat?.messages.find(m => 
            m.role === 'assistant' && m.isStreaming
          );
            
          if (assistantMessage) {
            await get().updateMessage(chatId, assistantMessage.id, {
              content: errorMessage,
              isStreaming: false,
            });
          }
        } finally {
          set({ isLoading: false });
        }
      },
      
      loadChats: async () => {
        try {
          set({ isLoading: true });
          
          if (get().useBackend) {
            try {
              // Try backend first
              const backendChats = await chatService.getChats();
              const frontendChats = backendChats.map(backendChatToFrontend);
              
              set({ 
                chats: frontendChats,
                isInitialized: true,
                useBackend: true
              });
              return;
            } catch (error) {
              console.warn('Backend chat loading failed, falling back to localStorage:', error);
              set({ useBackend: false });
              // Fall through to localStorage
            }
          }
          
          // Fallback to localStorage (chats are already loaded via persist middleware)
          set({ 
            isInitialized: true,
            useBackend: false
          });
        } catch (error) {
          console.error('Failed to load chats:', error);
          set({ 
            isInitialized: true,
            useBackend: false
          });
        } finally {
          set({ isLoading: false });
        }
      },
      
      loadChat: async (chatId: string) => {
        try {
          set({ isLoading: true });
          
          if (get().useBackend) {
            try {
              const backendChat = await chatService.getChat(chatId);
              const frontendChat = backendChatToFrontend(backendChat);
              
              set((state) => ({
                chats: state.chats.map(chat => 
                  chat.id === chatId ? frontendChat : chat
                ),
              }));
              return;
            } catch (error) {
              console.warn('Backend chat loading failed:', error);
            }
          }
          
          // Chat is already in local state via persist middleware
        } catch (error) {
          console.error('Failed to load chat:', error);
        } finally {
          set({ isLoading: false });
        }
      },
      
      syncChat: async (chatId: string) => {
        try {
          await get().loadChat(chatId);
        } catch (error) {
          console.error('Failed to sync chat:', error);
        }
      },
      
      retryBackendConnection: async () => {
        try {
          set({ isLoading: true });
          
          // Test backend connection
          const backendChats = await chatService.getChats();
          
          // If successful, switch back to backend
          set({ 
            useBackend: true,
            chats: backendChats.map(backendChatToFrontend)
          });
          
          console.log('✅ Successfully reconnected to backend');
        } catch (error) {
          console.error('Backend connection still failed:', error);
          set({ useBackend: false });
        } finally {
          set({ isLoading: false });
        }
      },
      
      switchToLocalStorage: () => {
        set({ useBackend: false });
        console.log('🔄 Switched to localStorage mode');
      },
    }),
    {
      name: 'frea-chat-storage',
      partialize: (state) => ({ 
        chats: state.chats,
        activeChatId: state.activeChatId,
        useBackend: state.useBackend
      }),
      onRehydrateStorage: () => (state) => {
        // Convert string dates back to Date objects when rehydrating from localStorage
        if (state) {
          state.chats = state.chats.map(chat => ({
            ...chat,
            createdAt: new Date(chat.createdAt),
            updatedAt: new Date(chat.updatedAt),
            messages: chat.messages.map(msg => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            })),
          }));
        }
      },
    }
  )
);
