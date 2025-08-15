import type { ChatConversation, ChatMessage, ProblemContext } from "./types"
import { GeminiService } from "./gemini-service"

export class ChatService {
  static async createConversation(
    userId: string,
    problemSlug: string,
    problemTitle: string,
    difficulty: string,
  ): Promise<ChatConversation> {
    const response = await fetch("/api/chat/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, problemSlug, problemTitle, difficulty }),
    })

    if (!response.ok) {
      throw new Error("Failed to create conversation")
    }

    return response.json()
  }

  static async getUserConversations(userId: string): Promise<ChatConversation[]> {
    const response = await fetch(`/api/chat/conversations?userId=${userId}`)

    if (!response.ok) {
      throw new Error("Failed to fetch conversations")
    }

    return response.json()
  }

  static async getMessages(conversationId: number): Promise<ChatMessage[]> {
    const response = await fetch(`/api/chat/messages?conversationId=${conversationId}`)

    if (!response.ok) {
      throw new Error("Failed to fetch messages")
    }

    return response.json()
  }

  static async addMessage(
    conversationId: number,
    role: "user" | "assistant",
    content: string,
    messageType = "text",
  ): Promise<ChatMessage> {
    const response = await fetch("/api/chat/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, role, content, messageType }),
    })

    if (!response.ok) {
      throw new Error("Failed to add message")
    }

    return response.json()
  }

  static async fetchProblemData(slug: string): Promise<ProblemContext> {
    // In a real implementation, this would fetch from LeetCode API or your database
    const problemDatabase: Record<string, ProblemContext> = {
      "two-sum": {
        title: "Two Sum",
        difficulty: "Easy",
        slug: "two-sum",
        description:
          "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        examples: [
          "Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1].",
          "Input: nums = [3,2,4], target = 6\nOutput: [1,2]",
          "Input: nums = [3,3], target = 6\nOutput: [0,1]",
        ],
        constraints: [
          "2 <= nums.length <= 10^4",
          "-10^9 <= nums[i] <= 10^9",
          "-10^9 <= target <= 10^9",
          "Only one valid answer exists.",
        ],
      },
      "add-two-numbers": {
        title: "Add Two Numbers",
        difficulty: "Medium",
        slug: "add-two-numbers",
        description: "You are given two non-empty linked lists representing two non-negative integers.",
        examples: ["Input: l1 = [2,4,3], l2 = [5,6,4]\nOutput: [7,0,8]\nExplanation: 342 + 465 = 807."],
        constraints: ["The number of nodes in each linked list is in the range [1, 100].", "0 <= Node.val <= 9"],
      },
    }

    return (
      problemDatabase[slug] || {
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
    )
  }

  static async generateAIResponse(
    message: string,
    problemContext?: ProblemContext,
    messageType: 'hint' | 'approach' | 'steps' | 'debug' | 'general' = 'general'
  ): Promise<string> {
    try {
      return await GeminiService.generateResponse(message, problemContext, messageType)
    } catch (error) {
      console.error('Failed to generate AI response:', error)
      
      // Fallback responses
      const fallbacks = {
        hint: "💡 Think about what data structure would help you solve this efficiently. Consider the operations you need to perform.",
        approach: "🎯 Consider both brute force and optimized approaches. What's the time complexity you're aiming for?",
        steps: "📝 Let's break this down: 1) Understand the problem, 2) Identify patterns, 3) Choose data structures, 4) Implement step by step.",
        debug: "🐛 Check your edge cases, verify your logic step by step, and test with the given examples.",
        general: "🤖 I'm here to help! Feel free to ask for hints, approaches, or step-by-step guidance."
      }
      
      return fallbacks[messageType] || fallbacks.general
    }
  }
}
