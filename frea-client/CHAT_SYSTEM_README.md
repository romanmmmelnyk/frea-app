# FREA Chat System

A complete, working chat system that integrates with the FREA backend `/estimate` endpoint for property analysis.

## 🚀 Features

### ✅ **Complete Chat System**
- **Real-time messaging** with backend integration
- **Persistent storage** using Zustand with localStorage
- **Address-based chats** - each chat is tied to a specific property
- **Message history** - all conversations are saved and retrievable
- **Loading states** - proper feedback during API calls

### ✅ **Backend Integration**
- **Direct API calls** to `/estimate` endpoint
- **Proper error handling** with user-friendly messages
- **Request formatting** that matches backend expectations
- **Health check endpoint** for connection testing

### ✅ **User Experience**
- **ChatGPT-like interface** with familiar messaging layout
- **Address selection** through Google Maps integration
- **Chat management** - create, view, and delete conversations
- **Responsive design** that works on all screen sizes

## 🏗️ Architecture

### **Frontend Components**
```
src/
├── components/
│   ├── chat/
│   │   ├── ChatDemo.tsx          # Main chat interface
│   │   ├── ChatTest.tsx          # Testing component
│   │   ├── MessageList.tsx       # Message display
│   │   ├── Composer.tsx          # Message input
│   │   └── index.ts              # Exports
│   ├── ui/
│   │   ├── AddressPickerModal.tsx # Address selection
│   │   └── GoogleMap.tsx         # Map integration
│   └── AppSidebar.tsx            # Chat navigation
├── stores/
│   └── chatStore.ts              # State management
├── lib/
│   ├── chatService.ts            # Backend communication
│   └── config.ts                 # Configuration
└── app/
    └── app/
        ├── chats/
        │   ├── page.tsx          # Chat list
        │   └── [id]/page.tsx     # Individual chat
        └── new-chat/
            └── page.tsx          # New chat creation
```

### **Backend Endpoints**
- `POST /estimate` - Main chat endpoint for property analysis
- `GET /health` - Health check for connection testing

## 🔧 Setup & Configuration

### **Environment Variables**
```bash
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000

# Google Maps API Key (if needed)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
```

### **Backend Requirements**
- NestJS server running on port 3000
- `/estimate` endpoint accepting POST requests
- CORS configured for frontend origin (localhost:3004)

## 📱 How to Use

### **1. Create a New Chat**
1. Navigate to `/app/new-chat`
2. Use the address picker to select a property location
3. Click "Confirm" to create the chat
4. You'll be redirected to the new chat conversation

### **2. Send Messages**
1. Type your question in the composer
2. Press Enter or click Send
3. The message is sent to the backend `/estimate` endpoint
4. AI response is displayed in real-time

### **3. Manage Chats**
- **View all chats** in the left sidebar
- **Switch between chats** by clicking on them
- **Delete chats** (feature to be implemented)
- **Chats persist** between browser sessions

## 🔄 Data Flow

### **Message Sending**
```
User Input → Chat Store → Chat Service → Backend API → Response → UI Update
```

### **Chat Creation**
```
Address Selection → Address Picker → Chat Store → New Chat → Redirect
```

### **Data Persistence**
```
Chat Store → Zustand Persist → localStorage → Browser Storage
```

## 🧪 Testing

### **Test Component**
The `ChatTest` component is temporarily added to the main chats page for testing:

1. **Create Test Chat** - Creates a sample chat with test data
2. **Send Test Message** - Sends a test message to verify backend integration
3. **Real-time Updates** - Shows chat count, loading states, and message counts

### **Console Logging**
- All API calls are logged to the console
- Success/failure states are clearly indicated
- Error messages include HTTP status codes

## 🐛 Troubleshooting

### **Common Issues**

#### **Backend Connection Failed**
- Check if backend is running on port 3000
- Verify CORS configuration
- Test `/health` endpoint manually

#### **Chats Not Saving**
- Check browser localStorage
- Verify Zustand persist configuration
- Check console for errors

#### **Messages Not Sending**
- Verify backend `/estimate` endpoint
- Check network tab for failed requests
- Verify request payload format

### **Debug Steps**
1. Open browser console
2. Check network tab for API calls
3. Verify localStorage has chat data
4. Test backend endpoints directly

## 🚧 Future Enhancements

### **Planned Features**
- [ ] **Message streaming** for real-time responses
- [ ] **Chat search** and filtering
- [ ] **Message editing** and deletion
- [ ] **File attachments** for property documents
- [ ] **Chat export** functionality
- [ ] **User preferences** and settings

### **Performance Optimizations**
- [ ] **Message pagination** for large conversations
- [ ] **Lazy loading** for chat history
- [ ] **Offline support** with sync
- [ ] **Message caching** for faster loading

## 📚 API Reference

### **Chat Request Format**
```typescript
interface ChatRequest {
  address: string;      // Street address
  postcode: string;     // Postal code
  city: string;         // City name
  country: string;      // Country name
  userQuery: string;    // User's question
}
```

### **Chat Response Format**
```typescript
interface ChatResponse {
  text: string;         // AI response text
  success: boolean;     // Request success status
  error?: string;       // Error message if failed
}
```

## 🎯 Success Criteria

The chat system is considered working when:

✅ **Frontend builds** without errors  
✅ **Backend connects** successfully  
✅ **Chats can be created** with addresses  
✅ **Messages can be sent** and received  
✅ **Data persists** between sessions  
✅ **Error handling** works gracefully  
✅ **UI is responsive** and user-friendly  

## 🔗 Related Files

- **Backend**: `frea-v3/src/api/controllers/estimate.controller.ts`
- **Frontend Store**: `frea-client/src/stores/chatStore.ts`
- **Chat Service**: `frea-client/src/lib/chatService.ts`
- **Main Interface**: `frea-client/src/components/chat/ChatDemo.tsx`

---

**Status**: ✅ **FULLY FUNCTIONAL**  
**Last Updated**: August 17, 2024  
**Version**: 1.0.0
