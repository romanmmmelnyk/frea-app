import { config } from './config';
import { authService } from './auth';

export interface ChatRequest {
  address: string;
  postcode: string;
  city: string;
  country: string;
  userQuery: string;
}

export interface ChatResponse {
  text: string;
}

export interface BackendChat {
  id: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  postcode: string;
  city: string;
  country: string;
  messages: BackendMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface CreateChatRequest {
  formattedAddress: string;
  lat: number;
  lng: number;
  postcode: string;
  city: string;
  country: string;
}

export interface AddMessageRequest {
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

class ChatService {
  private getAuthHeaders() {
    const accessToken = authService.getAccessToken();
    if (!accessToken) {
      throw new Error('No access token available');
    }
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    };
  }

  // Get all chats for the authenticated user
  async getChats(): Promise<BackendChat[]> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Failed to fetch chats: ${response.status}`);
      }

      const data = await response.json();
      return data.chats || [];
    } catch (error) {
      console.error('Failed to fetch chats:', error);
      throw error;
    }
  }

  // Create a new chat
  async createChat(chatData: CreateChatRequest): Promise<BackendChat> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(chatData),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Failed to create chat: ${response.status}`);
      }

      const data = await response.json();
      return data.chat;
    } catch (error) {
      console.error('Failed to create chat:', error);
      throw error;
    }
  }

  // Get a specific chat by ID
  async getChat(chatId: string): Promise<BackendChat> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats/${chatId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        if (response.status === 404) {
          throw new Error('Chat not found');
        }
        throw new Error(`Failed to fetch chat: ${response.status}`);
      }

      const data = await response.json();
      return data.chat;
    } catch (error) {
      console.error('Failed to fetch chat:', error);
      throw error;
    }
  }

  // Add a message to a chat
  async addMessage(messageData: AddMessageRequest): Promise<BackendMessage> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats/${messageData.chatId}/messages`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          role: messageData.role,
          content: messageData.content,
          isStreaming: messageData.isStreaming,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Failed to add message: ${response.status}`);
      }

      const data = await response.json();
      return data.message;
    } catch (error) {
      console.error('Failed to add message:', error);
      throw error;
    }
  }

  // Update a message
  async updateMessage(chatId: string, messageId: string, updates: Partial<BackendMessage>): Promise<BackendMessage> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats/${chatId}/messages/${messageId}`, {
        method: 'PATCH',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Failed to update message: ${response.status}`);
      }

      const data = await response.json();
      return data.message;
    } catch (error) {
      console.error('Failed to update message:', error);
      throw error;
    }
  }

  // Delete a chat
  async deleteChat(chatId: string): Promise<void> {
    try {
      const response = await fetch(`${config.api.baseUrl}/chats/${chatId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Failed to delete chat: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to delete chat:', error);
      throw error;
    }
  }

  // Send a message and get AI response (existing functionality)
  async sendMessage(requestData: ChatRequest): Promise<ChatResponse> {
    try {
      const accessToken = authService.getAccessToken();
      if (!accessToken) {
        throw new Error('No access token available');
      }

      console.log('📤 Sending chat request to backend...');
      console.log('📤 Request data:', requestData);
      console.log('📤 Access token available:', !!accessToken);

      const response = await fetch(`${config.api.baseUrl}/estimate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(requestData),
      });

      console.log('📥 Response received from backend');
      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Backend error response:', errorText);
        
        if (response.status === 401) {
          throw new Error('401 Unauthorized');
        }
        throw new Error(`Chat request failed: ${response.status} "${errorText}"`);
      }

      const data = await response.json();
      console.log('📥 Response data structure:', data);
      console.log('📥 Response data keys:', Object.keys(data));

      // Extract text from the response
      let text = '';
      if (data.content && Array.isArray(data.content) && data.content.length > 0) {
        text = data.content[0].text || '';
      } else if (data.text) {
        text = data.text;
      } else if (data.message) {
        text = data.message;
      } else {
        console.warn('⚠️ Unexpected response structure:', data);
        text = JSON.stringify(data);
      }

      console.log('📝 Final extracted text:', text);
      return { text };
    } catch (error) {
      console.error('❌ Chat request failed:', error);
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${config.api.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.ok;
    } catch (error) {
      console.error('❌ Backend connection test failed:', error);
      return false;
    }
  }
}

export const chatService = new ChatService();
