# LeetCode AI Helper - Now with Gemini AI! 🚀

A Chrome extension that provides AI-powered assistance for LeetCode problems using Google's Gemini AI.

## ✨ What's New - Gemini Integration

The application now uses **Google's Gemini AI** instead of hardcoded responses! This means:

- 🧠 **Real AI responses** tailored to your specific questions
- 🎯 **Context-aware hints** based on the current LeetCode problem
- 📚 **Adaptive learning** that adjusts to your skill level
- 💡 **Natural conversation** - ask questions in your own words

## 🛠️ Updated Architecture

### Before (Hardcoded Responses)
```
User Question → Pattern Matching → Static Response Template
```

### After (Gemini AI)
```
User Question → Gemini AI API → Context-Aware AI Response
```

## 🚀 Quick Setup

### 1. Get Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in and create an API key
3. Copy the key

### 2. Configure Environment
```bash
# Edit .env.local
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Install & Run
```bash
npm install --legacy-peer-deps
npm run dev
```

### 4. Load Extension
1. Open Chrome → Extensions → Developer mode
2. Load unpacked → Select this folder
3. Visit any LeetCode problem page

## 🎯 Features

### AI-Powered Features
- **Smart Hints**: Progressive hints that adapt to your progress
- **Multiple Approaches**: AI explains different solution strategies
- **Step-by-Step Guidance**: Detailed implementation walkthrough
- **Debug Help**: AI helps troubleshoot your code
- **Natural Conversation**: Ask questions in plain English

### Extension Features
- **Floating Widget**: Draggable, minimizable chat interface
- **Problem Detection**: Automatically detects current LeetCode problem
- **Progress Tracking**: Remembers your learning journey
- **Offline Fallback**: Works even when API is unavailable

## 🧪 How It Works

### Extension (content.js)
```javascript
// Now calls the web app API with Gemini integration
const response = await fetch(`${WEB_APP_URL}/api/chat/extension`, {
  method: 'POST',
  body: JSON.stringify({
    message: userMessage,
    problem: problemContext,
    userId: currentUser?.id
  })
})
```

### Backend (gemini-service.ts)
```typescript
// Uses Google's Generative AI
const result = await this.model.generateContent(prompt)
const response = await result.response
return response.text()
```

## 📊 Benefits of Gemini Integration

### For Users
- **Personalized responses** based on your specific question
- **Better explanations** that adapt to your understanding level
- **More natural interaction** - no need to use specific keywords
- **Contextual help** that considers the current problem

### For Developers
- **Scalable AI responses** without maintaining response templates
- **Easy to extend** with new features and capabilities
- **Cost-effective** using Gemini's free tier
- **Fallback system** ensures reliability

## 🔧 API Configuration

### Gemini Service Features
- **Model**: Gemini 1.5 Flash (fast and free)
- **Context injection**: Problem title, difficulty, and description
- **Response types**: Hints, approaches, steps, debugging help
- **Error handling**: Graceful fallback to static responses
- **Rate limiting**: Built-in request optimization

### Environment Variables
```bash
GEMINI_API_KEY=your_key_here          # Required for AI features
JWT_SECRET=your_jwt_secret            # For user authentication  
DATABASE_URL=your_db_url              # For progress tracking
```

## 🎮 Usage Examples

### Before (Limited)
```
User: "hint"
Bot: [Predefined hint template]
```

### After (AI-Powered)
```
User: "I'm stuck on this problem, can you help me understand what approach to use?"
Gemini: "Looking at this Two Sum problem, I can see you're dealing with finding pairs that add up to a target. The key insight here is that for each number you encounter, you can calculate what its 'complement' would need to be (target minus current number). Instead of checking every possible pair, which would be O(n²), you can use a hash map to store numbers you've seen and check if the complement exists in O(1) time. This gives you an optimal O(n) solution. Would you like me to walk through the implementation step by step?"
```

## 🛡️ Reliability Features

- **Fallback responses** when API is unavailable
- **Error handling** with user-friendly messages
- **Request optimization** to minimize API calls
- **Local caching** for repeated questions

## 📈 Future Enhancements

- **Code review** capabilities
- **Problem recommendations** based on AI analysis
- **Advanced debugging** with code analysis
- **Learning path** suggestions

## 🔍 Troubleshooting

1. **AI responses seem basic**: Check if your Gemini API key is correctly configured
2. **Extension not working**: Ensure the Next.js server is running on localhost:3000
3. **No responses**: Check browser console for API errors
4. **Build errors**: Run `npm install --legacy-peer-deps` to resolve dependency conflicts

---

**Ready to experience AI-powered LeetCode assistance? Set up your Gemini API key and start coding smarter! 🚀**
