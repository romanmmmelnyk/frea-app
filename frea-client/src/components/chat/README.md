# chat components

`MessageBubble` one message. role is `user | assistant | system`. `isStreaming` shows the cursor.

`MessageList` scrolls to the bottom when a message lands, unless you've scrolled up.

`Composer` grows with the text. enter sends, shift+enter is a newline.

`TypingIndicator` is the dots.

```ts
type Message = {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: Date
  isStreaming?: boolean
}
```

```tsx
<MessageList messages={messages} />
{isTyping && <TypingIndicator />}
<Composer onSend={handleSend} />
```

colors come from the design tokens, not from random hex in here.
