"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Lightbulb, Code, Target, History, LogOut, BarChart3 } from "lucide-react"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useAuth } from "@/components/auth/auth-provider"
import type { ChatMessage, ChatConversation, ProblemContext } from "@/lib/types"
import { ChatService } from "@/lib/chat-service"
import Link from "next/link"

export default function LeetCodeChatbot() {
  return (
    <AuthGuard>
      <ChatbotInterface />
    </AuthGuard>
  )
}

function ChatbotInterface() {
  const { user, logout } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [currentProblem, setCurrentProblem] = useState<ProblemContext | null>(null)
  const [currentConversation, setCurrentConversation] = useState<ChatConversation | null>(null)
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [hintLevel, setHintLevel] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (user) {
      loadConversations()
      handleExtensionAuth()
      handleProblemFromUrl()

      // Start with welcome message if no conversations
      if (messages.length === 0) {
        setMessages([
          {
            id: "welcome",
            conversation_id: 0,
            role: "assistant",
            content: `Welcome back, ${user.name}! 🎉

I'm your enhanced LeetCode AI assistant. I can help you with:

🔗 **Smart Problem Detection** - Paste any LeetCode URL and I'll analyze it instantly
💡 **Progressive Hints** - Get hints that adapt to your learning style  
📚 **Step-by-Step Guidance** - Detailed breakdowns for complex problems
🧠 **Personalized Learning** - I remember your progress and adapt to your needs
📊 **Progress Tracking** - Keep track of problems you've solved and areas to improve

**Quick Start:**
• Paste a LeetCode problem URL
• Describe a problem you're working on
• Ask "What should I practice today?" for personalized recommendations

What would you like to work on?`,
            message_type: "text",
            created_at: new Date().toISOString(),
          },
        ])
      }
    }
  }, [user])

  const handleExtensionAuth = () => {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get("extension") === "true" && user) {
      // Send auth data to extension
      if ((window as any).chrome && (window as any).chrome.runtime) {
        (window as any).chrome.runtime.sendMessage("extension-id", {
          type: "AUTH_SUCCESS",
          user: user,
          token: "auth-token", // In real app, get actual token
        })
      }
    }
  }

  const handleProblemFromUrl = async () => {
    const urlParams = new URLSearchParams(window.location.search)
    const problemSlug = urlParams.get("problem")

    if (problemSlug) {
      try {
        const problemData = await ChatService.fetchProblemData(problemSlug)
        setCurrentProblem(problemData)

        // Auto-start conversation with this problem
        const welcomeMessage = `I can see you're working on "${problemData.title}" from the Chrome extension! How can I help you solve this ${problemData.difficulty} problem?`

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            conversation_id: 0,
            role: "assistant",
            content: welcomeMessage,
            message_type: "text",
            created_at: new Date().toISOString(),
          },
        ])
      } catch (error) {
        console.error("Failed to load problem from URL:", error)
      }
    }
  }

  const loadConversations = async () => {
    if (!user) return
    try {
      const userConversations = await ChatService.getUserConversations(user.id)
      setConversations(userConversations)
    } catch (error) {
      console.error("Failed to load conversations:", error)
    }
  }

  const loadConversation = async (conversation: ChatConversation) => {
    try {
      setLoading(true)
      const conversationMessages = await ChatService.getMessages(conversation.id)
      setMessages(conversationMessages)
      setCurrentConversation(conversation)
      setCurrentProblem({
        title: conversation.problem_title,
        difficulty: conversation.problem_difficulty as "Easy" | "Medium" | "Hard",
        slug: conversation.problem_slug,
        description: `Problem: ${conversation.problem_title}`,
        examples: [],
        constraints: [],
      })
      setShowHistory(false)
    } catch (error) {
      console.error("Failed to load conversation:", error)
    } finally {
      setLoading(false)
    }
  }

  const startNewConversation = () => {
    setMessages([
      {
        id: "new-welcome",
        conversation_id: 0,
        role: "assistant",
        content: "Ready to tackle a new problem! Share a LeetCode URL or describe what you're working on.",
        message_type: "text",
        created_at: new Date().toISOString(),
      },
    ])
    setCurrentConversation(null)
    setCurrentProblem(null)
    setHintLevel(0)
    setShowHistory(false)
  }

  const generateIntelligentHint = async (
    problem: ProblemContext,
    level: number,
    userHistory?: any,
  ): Promise<string> => {
    try {
      // Use Gemini AI to generate personalized hints
      return await ChatService.generateAIResponse(
        `Give me a progressive hint for this problem. This is hint level ${level}.`,
        problem,
        'hint'
      )
    } catch (error) {
      console.error('Failed to generate AI hint:', error)
      
      // Fallback hints if AI fails
      const fallbackHints = [
        "🤔 Think about what data structure allows O(1) lookups. What operations do you need to perform repeatedly?",
        "� Consider the relationship between elements. Is there a mathematical property you can exploit?",
        "🎯 What if you store information as you process each element? How could that help with future elements?",
        "✨ Think about the time complexity you're aiming for. Can you solve this in a single pass?",
        "� Consider edge cases: empty input, single elements, or duplicate values."
      ]
      
      return fallbackHints[Math.min(level, fallbackHints.length - 1)]
    }
  }

  const generateStepByStep = async (problem: ProblemContext): Promise<string> => {
    try {
      // Use Gemini AI to generate step-by-step guidance
      return await ChatService.generateAIResponse(
        "Guide me through solving this problem step by step with code examples.",
        problem,
        'steps'
      )
    } catch (error) {
      console.error('Failed to generate AI steps:', error)
      
      // Fallback step-by-step guide
      return `📋 **Step-by-Step Solution for "${problem.title}":**

**Step 1: Understand the Problem**
• Analyze the input and output requirements
• Look at the examples to understand the pattern
• Note any constraints that might affect your approach

**Step 2: Choose Your Approach**
• Start with the most intuitive solution
• Consider time and space complexity requirements
• Think about appropriate data structures

**Step 3: Implementation Strategy**
• Break down the solution into smaller parts
• Handle edge cases early
• Write clean, readable code

**Step 4: Test and Optimize**
• Test with the provided examples
• Consider edge cases
• Optimize if needed

Would you like me to elaborate on any of these steps?`
    }
  }

  const analyzeComplexProblem = async (text: string): Promise<ProblemContext | null> => {
    // Enhanced problem detection with better parsing
    const urlMatch = text.match(/leetcode\.com\/problems\/([^/\s]+)/)
    if (urlMatch) {
      const slug = urlMatch[1]
      try {
        // In a real implementation, you'd fetch from LeetCode API or your database
        const problemData = await ChatService.fetchProblemData(slug)
        return problemData
      } catch (error) {
        console.error("Failed to fetch problem data:", error)
        return {
          title: slug
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" "),
          difficulty: "Medium",
          slug,
          description: `Problem: ${slug}`,
          examples: [],
          constraints: [],
        }
      }
    }

    // Pattern-based detection for common problems
    const patterns = [
      {
        keywords: ["two sum", "target sum", "pair sum"],
        result: {
          title: "Two Sum",
          difficulty: "Easy" as const,
          slug: "two-sum",
          description: text,
          examples: ["Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]"],
          constraints: ["2 <= nums.length <= 10^4"],
        },
      },
      {
        keywords: ["linked list", "add two numbers"],
        result: {
          title: "Add Two Numbers",
          difficulty: "Medium" as const,
          slug: "add-two-numbers",
          description: text,
          examples: ["Input: l1 = [2,4,3], l2 = [5,6,4]\nOutput: [7,0,8]"],
          constraints: ["The number of nodes in each linked list is in the range [1, 100]"],
        },
      },
    ]

    const lowerText = text.toLowerCase()
    for (const pattern of patterns) {
      if (pattern.keywords.some((keyword) => lowerText.includes(keyword))) {
        return pattern.result
      }
    }

    return null
  }

  const handleSendMessage = async () => {
    if (!input.trim() || !user) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      conversation_id: currentConversation?.id || 0,
      role: "user",
      content: input,
      message_type: "text",
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setLoading(true)

    try {
      // Analyze for new problem
      const detectedProblem = await analyzeComplexProblem(input)
      if (detectedProblem && (!currentProblem || currentProblem.slug !== detectedProblem.slug)) {
        setCurrentProblem(detectedProblem)
        setHintLevel(0)

        // Create new conversation
        const conversation = await ChatService.createConversation(
          user.id,
          detectedProblem.slug,
          detectedProblem.title,
          detectedProblem.difficulty,
        )
        setCurrentConversation(conversation)
        await loadConversations()
      }

      // Save user message
      if (currentConversation) {
        await ChatService.addMessage(currentConversation.id, "user", input)
      }

      // Generate intelligent response
      let botResponse = ""
      let messageType: ChatMessage["message_type"] = "text"

      if (input.toLowerCase().includes("hint")) {
        if (currentProblem) {
          botResponse = await generateIntelligentHint(currentProblem, hintLevel)
          setHintLevel((prev) => prev + 1)
          messageType = "hint"
        } else {
          botResponse =
            "I'd love to give you a hint! First, share a problem with me by pasting a LeetCode URL or describing what you're working on."
        }
      } else if (input.toLowerCase().includes("step") || input.toLowerCase().includes("guide")) {
        if (currentProblem) {
          botResponse = await generateStepByStep(currentProblem)
          messageType = "step"
        } else {
          botResponse = "I can provide step-by-step guidance! Share a problem first, and I'll break it down for you."
        }
      } else if (input.toLowerCase().includes("practice") || input.toLowerCase().includes("recommend")) {
        botResponse = `🎯 **Personalized Recommendations for ${user.name}:**

Based on your progress, here are some great problems to try:

**🟢 Easy (Build Confidence):**
• Two Sum - Classic hash map problem
• Valid Parentheses - Stack fundamentals
• Merge Two Sorted Lists - Linked list basics

**🟡 Medium (Level Up):**
• Add Two Numbers - Linked list manipulation
• Longest Substring Without Repeating Characters - Sliding window
• 3Sum - Two pointers technique

**🔴 Hard (Challenge Yourself):**
• Median of Two Sorted Arrays - Binary search mastery
• Trapping Rain Water - Advanced two pointers

Which difficulty would you like to start with?`
      } else if (detectedProblem) {
        botResponse = `🎉 **Excellent! I've analyzed "${detectedProblem.title}"**

**📊 Problem Overview:**
• **Difficulty:** ${detectedProblem.difficulty}
• **Type:** ${detectedProblem.slug.includes("array") ? "Array" : detectedProblem.slug.includes("tree") ? "Tree" : detectedProblem.slug.includes("linked") ? "Linked List" : "Algorithm"} Problem
• **Key Skills:** Pattern recognition, optimal data structures

**🚀 I'm ready to help you master this problem!**

**What would you like to do?**
• 💡 "Give me a hint" - Progressive hints tailored to your level
• 📚 "Step by step guide" - Detailed solution breakdown
• 🧠 "Explain the approach" - High-level strategy discussion
• 💻 "Show me code" - Implementation examples

I'll adapt my explanations to help you learn most effectively. What sounds good?`
      } else {
        // Use AI for general responses
        try {
          if (currentProblem) {
            botResponse = await ChatService.generateAIResponse(input, currentProblem, 'general')
          } else {
            botResponse = await ChatService.generateAIResponse(input, undefined, 'general')
          }
        } catch (error) {
          console.error('AI response failed:', error)
          botResponse = `Hi ${user.name}! 👋

I'm here to help you become a better problem solver. Here's what I can do:

**🔗 Smart Problem Analysis**
Paste any LeetCode URL and I'll instantly analyze it

**💡 Intelligent Hints**
Get progressive hints that adapt to your learning style

**📚 Personalized Learning**
I remember your progress and suggest what to practice next

**🎯 Quick Actions:**
• "Give me a hint" - Progressive problem-solving guidance
• "Step by step" - Detailed solution walkthrough  
• "What should I practice?" - Personalized recommendations

Try pasting a LeetCode problem URL or asking me anything!`
        }
      }

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        conversation_id: currentConversation?.id || 0,
        role: "assistant",
        content: botResponse,
        message_type: messageType,
        created_at: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, botMessage])

      // Save bot message
      if (currentConversation) {
        await ChatService.addMessage(currentConversation.id, "assistant", botResponse, messageType)
      }
    } catch (error) {
      console.error("Failed to process message:", error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        conversation_id: currentConversation?.id || 0,
        role: "assistant",
        content: "I apologize, but I encountered an error processing your message. Please try again!",
        message_type: "text",
        created_at: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
      setInput("")
    }
  }

  const getCategoryIcon = (messageType?: string) => {
    switch (messageType) {
      case "hint":
        return <Lightbulb className="w-4 h-4" />
      case "step":
        return <Target className="w-4 h-4" />
      case "solution":
        return <Code className="w-4 h-4" />
      default:
        return <Bot className="w-4 h-4" />
    }
  }

  const getCategoryColor = (messageType?: string) => {
    switch (messageType) {
      case "hint":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "step":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "solution":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  if (showHistory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Card className="h-[90vh]">
            <CardHeader className="border-b bg-gradient-to-r from-slate-600 to-slate-700 text-white">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-6 h-6" />
                  Conversation History
                </div>
                <Button variant="secondary" size="sm" onClick={() => setShowHistory(false)}>
                  Back to Chat
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <Button onClick={startNewConversation} className="w-full mb-4">
                  Start New Conversation
                </Button>
                {conversations.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No conversations yet. Start chatting to see your history here!</p>
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <Card
                      key={conversation.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => loadConversation(conversation)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{conversation.problem_title}</h3>
                            <p className="text-sm text-gray-600">
                              {conversation.problem_difficulty} •{" "}
                              {new Date(conversation.updated_at).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="outline">{conversation.problem_difficulty}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-5xl mx-auto">
        <Card className="h-[90vh] flex flex-col shadow-xl">
          <CardHeader className="border-b bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bot className="w-7 h-7" />
                <div>
                  <h1 className="text-xl font-bold">LeetCode AI Assistant</h1>
                  <p className="text-blue-100 text-sm">Personalized learning for {user?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {currentProblem && (
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {currentProblem.title} • {currentProblem.difficulty}
                  </Badge>
                )}
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                    <BarChart3 className="w-4 h-4" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(true)}
                  className="text-white hover:bg-white/20"
                >
                  <History className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={logout} className="text-white hover:bg-white/20">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0">
            <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
              <div className="space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                          {getCategoryIcon(message.message_type)}
                        </div>
                      </div>
                    )}

                    <div className={`max-w-[85%] ${message.role === "user" ? "order-2" : ""}`}>
                      {message.role === "assistant" && message.message_type && message.message_type !== "text" && (
                        <Badge className={`mb-3 ${getCategoryColor(message.message_type)} border`}>
                          {message.message_type.charAt(0).toUpperCase() + message.message_type.slice(1)}
                        </Badge>
                      )}

                      <div
                        className={`rounded-2xl p-4 ${
                          message.role === "user"
                            ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white ml-auto shadow-lg"
                            : "bg-white border border-gray-200 shadow-sm"
                        }`}
                      >
                        <div className="prose prose-sm max-w-none">
                          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{message.content}</pre>
                        </div>
                        <p className={`text-xs mt-3 ${message.role === "user" ? "text-blue-100" : "text-gray-500"}`}>
                          {new Date(message.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>

                    {message.role === "user" && (
                      <div className="flex-shrink-0 order-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-white shadow-lg">
                          <User className="w-5 h-5" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white">
                        <Bot className="w-5 h-5" />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          <span className="text-gray-600">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="border-t bg-gray-50/50 p-6">
              <div className="flex gap-2 mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInput("Give me a hint")}
                  disabled={!currentProblem || loading}
                  className="hover:bg-yellow-50 hover:border-yellow-300"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Hint
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInput("Step by step guide")}
                  disabled={!currentProblem || loading}
                  className="hover:bg-blue-50 hover:border-blue-300"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Steps
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInput("Show me the solution")}
                  disabled={!currentProblem || loading}
                  className="hover:bg-green-50 hover:border-green-300"
                >
                  <Code className="w-4 h-4 mr-2" />
                  Solution
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInput("What should I practice today?")}
                  disabled={loading}
                  className="hover:bg-purple-50 hover:border-purple-300"
                >
                  🎯 Recommend
                </Button>
              </div>

              <div className="flex gap-3">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste LeetCode URL, ask for hints, or describe what you're working on..."
                  onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                  disabled={loading}
                  className="flex-1 rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || loading}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
