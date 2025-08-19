# Chat UI Components

This directory contains a complete set of chat UI components designed for modern chat applications with streaming support.

## Components

### MessageBubble
Displays individual chat messages with support for different roles (user, assistant, system).

**Features:**
- Role-based styling (user, assistant, system)
- Streaming indicator with animated cursor
- Responsive design with max-width constraints
- Icon representation for each role

**Props:**
```typescript
interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isStreaming?: boolean;
  className?: string;
}
```

### MessageList
Container component that manages a list of messages with auto-scroll functionality.

**Features:**
- Auto-scroll to bottom on new messages
- Smart scroll behavior (only scrolls if user is near bottom)
- Empty state with helpful message
- Optional timestamp display
- Optimized for streaming updates

**Props:**
```typescript
interface MessageListProps {
  messages: Message[];
  className?: string;
  autoScroll?: boolean;
  showTimestamps?: boolean;
}
```

### Composer
Input component for composing and sending messages.

**Features:**
- Auto-expanding textarea
- Enter to send (Shift+Enter for new line)
- Send button with proper disabled states
- Input preservation on focus
- Responsive design

**Props:**
```typescript
interface ComposerProps {
  onSend: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  initialValue?: string;
}
```

### TypingIndicator
Shows when the assistant is typing or processing a response.

**Features:**
- Animated typing dots
- Consistent styling with message bubbles
- Customizable message text

**Props:**
```typescript
interface TypingIndicatorProps {
  className?: string;
  message?: string;
}
```

## Message Interface

```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
  isStreaming?: boolean;
}
```

## Usage Example

```tsx
import { MessageList, Composer, TypingIndicator, Message } from '@/components/chat';

function ChatApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Show typing indicator
    setIsTyping(true);
    
    // Simulate response...
    setTimeout(() => {
      setIsTyping(false);
      // Add assistant response...
    }, 1000);
  };

  return (
    <div className="flex flex-col h-screen">
      <MessageList messages={messages} />
      {isTyping && <TypingIndicator />}
      <Composer onSend={handleSend} />
    </div>
  );
}
```

## Streaming Support

The components are designed to support streaming responses:

1. **MessageBubble** accepts an `isStreaming` prop that shows a typing cursor
2. **MessageList** automatically scrolls to bottom during streaming updates
3. **Composer** can be disabled during streaming to prevent multiple submissions

## Styling

All components use the design system tokens from `design.json`:
- Colors match the FREA Light Soft UI theme
- Border radius follows the 2xl specification
- Spacing uses the defined spacing scale
- Typography follows the Inter font family

## Accessibility

- Proper ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader friendly
- High contrast support

## Browser Support

- Modern browsers with ES6+ support
- CSS Grid and Flexbox
- CSS Custom Properties
- Intersection Observer API (for scroll optimization)
