"use client";

import { useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ChatTest() {
  const { chats, createChat, sendMessage, isLoading } = useChatStore();
  const [testAddress, setTestAddress] = useState('123 Test Street, London, UK');
  const [testMessage, setTestMessage] = useState('Tell me about this property');

  const handleCreateTestChat = () => {
    const newChat = createChat({
      formattedAddress: testAddress,
      lat: 51.5074,
      lng: -0.1278,
      postcode: 'SW1A 1AA',
      city: 'London',
      country: 'United Kingdom',
    });
    
    console.log('✅ Test chat created:', newChat);
  };

  const handleSendTestMessage = async () => {
    if (chats.length === 0) {
      console.log('❌ No chats available');
      return;
    }
    
    const chatId = chats[0].id;
    console.log('📤 Sending test message to chat:', chatId);
    
    try {
      await sendMessage(chatId, testMessage);
      console.log('✅ Test message sent successfully');
    } catch (error) {
      console.error('❌ Failed to send test message:', error);
    }
  };

  return (
    <div className="p-4 bg-gray-100 rounded-lg space-y-4">
      <h3 className="text-lg font-semibold">Chat System Test</h3>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium">Test Address:</label>
        <Input
          value={testAddress}
          onChange={(e) => setTestAddress(e.target.value)}
          placeholder="Enter test address"
        />
      </div>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium">Test Message:</label>
        <Input
          value={testMessage}
          onChange={(e) => setTestMessage(e.target.value)}
          placeholder="Enter test message"
        />
      </div>
      
      <div className="flex space-x-2">
        <Button onClick={handleCreateTestChat} disabled={isLoading}>
          Create Test Chat
        </Button>
        <Button onClick={handleSendTestMessage} disabled={chats.length === 0 || isLoading}>
          Send Test Message
        </Button>
      </div>
      
      <div className="text-sm">
        <p>Chats: {chats.length}</p>
        <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
        {chats.length > 0 && (
          <div>
            <p>Latest chat: {chats[0].formattedAddress}</p>
            <p>Messages: {chats[0].messages.length}</p>
          </div>
        )}
      </div>
    </div>
  );
}
