"use client"

import { useState } from "react"

export default function TestChatPage() {
  const [message, setMessage] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [conversationHistory, setConversationHistory] = useState<string[]>([])

  const testChatAPI = async () => {
    if (!message.trim()) return

    setLoading(true)
    try {
      const res = await fetch('/api/chat/extension', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          problem: {
            title: "Two Sum",
            difficulty: "Easy",
            slug: "two-sum"
          },
          userId: "test-user",
          conversationHistory: conversationHistory
        })
      })

      const data = await res.json()
      
      if (res.ok) {
        setResponse(data.response)
        setConversationHistory(prev => [...prev, message, data.response])
      } else {
        setResponse(`Error: ${data.error || 'Unknown error'}`)
      }
    } catch (error) {
      setResponse(`Network error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = () => {
    setConversationHistory([])
    setResponse("")
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">🤖 Enhanced Chatbot Test</h1>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Test Message:</label>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask something about Two Sum problem..."
            className="w-full p-3 border rounded-lg"
            onKeyPress={(e) => e.key === 'Enter' && testChatAPI()}
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={testChatAPI}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Send Message"}
          </button>
          
          <button
            onClick={clearHistory}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Clear History
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Conversation History ({conversationHistory.length} messages):</h3>
            <div className="bg-gray-50 p-3 rounded-lg h-40 overflow-y-auto text-sm">
              {conversationHistory.length === 0 ? (
                <p className="text-gray-500">No conversation history yet</p>
              ) : (
                conversationHistory.map((msg, idx) => (
                  <div key={idx} className={`mb-2 ${idx % 2 === 0 ? 'text-blue-600' : 'text-green-600'}`}>
                    <strong>{idx % 2 === 0 ? 'User:' : 'AI:'}</strong> {msg}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">AI Response:</h3>
            <div className="bg-green-50 p-3 rounded-lg h-40 overflow-y-auto">
              {response ? (
                <div className="whitespace-pre-wrap">{response}</div>
              ) : (
                <p className="text-gray-500">No response yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">🧪 Try these test messages:</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Give me a hint",
              "What's the best approach?", 
              "I'm stuck on this problem",
              "Walk me through step by step",
              "How do I optimize this?",
              "I need debugging help"
            ].map((testMsg) => (
              <button
                key={testMsg}
                onClick={() => setMessage(testMsg)}
                className="p-2 bg-white border rounded text-sm hover:bg-gray-50"
              >
                "{testMsg}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
