import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"
import { GeminiService } from "@/lib/gemini-service"

export async function POST(request: NextRequest) {
  try {
    const { message, problem, userId, conversationHistory } = await request.json()

    if (!message || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Prepare conversation context for Gemini
    const recentHistory = conversationHistory || []
    const lowerMessage = message.toLowerCase()
    
    // Generate AI response using Gemini with better message categorization
    let response = ""

    if (lowerMessage.includes("hint") || lowerMessage.includes("clue")) {
      response = await GeminiService.generateHint(problem, recentHistory)
    } else if (lowerMessage.includes("approach") || lowerMessage.includes("strategy") || lowerMessage.includes("solve") || lowerMessage.includes("method")) {
      response = await GeminiService.generateApproach(problem, recentHistory)
    } else if (lowerMessage.includes("step") || lowerMessage.includes("guide") || lowerMessage.includes("walk") || lowerMessage.includes("walkthrough")) {
      response = await GeminiService.generateSteps(problem, recentHistory)
    } else if (lowerMessage.includes("debug") || lowerMessage.includes("error") || lowerMessage.includes("wrong") || lowerMessage.includes("fix")) {
      response = await GeminiService.generateDebuggingHelp(problem, message, recentHistory)
    } else if (lowerMessage.includes("explain") || lowerMessage.includes("understand") || lowerMessage.includes("what") || lowerMessage.includes("how")) {
      response = await GeminiService.generateInteractiveResponse(message, problem, recentHistory)
    } else if (lowerMessage.includes("stuck") || lowerMessage.includes("confused") || lowerMessage.includes("lost") || lowerMessage.includes("help")) {
      response = await GeminiService.generateInteractiveResponse(`I'm stuck on ${problem?.title || 'this problem'}: ${message}`, problem, recentHistory)
    } else {
      response = await GeminiService.generateInteractiveResponse(message, {
        title: problem?.title || 'Current Problem',
        difficulty: problem?.difficulty || 'Unknown'
      }, recentHistory)
    }

    // Log interaction for analytics
    if (problem) {
      await DatabaseService.logInteraction(userId, problem.slug, "chat_message", {
        message,
        response_type: "extension_chat",
      })
    }

    return NextResponse.json({ response })
  } catch (error) {
    console.error("Extension chat error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function generateHint(problem: any): Promise<string> {
  if (!problem) {
    return "I'd love to give you a hint! Please make sure you're on a LeetCode problem page."
  }

  const hints: Record<string, string> = {
    "two-sum":
      "🤔 Think about what data structure allows O(1) lookups. For each number, what would its 'complement' be?",
    "add-two-numbers":
      "🔗 Think about how you add numbers by hand - you start from the rightmost digit. What happens when the sum exceeds 9?",
    "longest-substring-without-repeating-characters":
      "🪟 Consider using a sliding window approach. How can you track which characters you've seen?",
    default:
      "🎯 Start by understanding what the problem is asking. What's the input, what's the expected output, and what's the relationship between them?",
  }

  return hints[problem.slug] || hints.default
}

async function generateApproach(problem: any): Promise<string> {
  if (!problem) {
    return "Share the problem details and I'll suggest the best approach!"
  }

  const approaches: Record<string, string> = {
    "two-sum": `🎯 **Two Sum Approach:**

**Optimal Solution: Hash Map**
• Use a hash map to store numbers and their indices
• For each number, check if its complement (target - current) exists
• Time: O(n), Space: O(n)

**Why this works:**
• We only need to traverse the array once
• Hash map gives us O(1) lookup time
• We find the pair as soon as we encounter the second number`,

    default: `🧠 **General Problem-Solving Approach:**

1. **Understand the problem** - What are we trying to achieve?
2. **Identify patterns** - Does this remind you of other problems?
3. **Consider data structures** - What would make operations efficient?
4. **Think about edge cases** - Empty input, single element, etc.
5. **Start simple** - Can you solve a smaller version first?`,
  }

  return approaches[problem.slug] || approaches.default
}

async function generateSteps(problem: any): Promise<string> {
  if (!problem) {
    return "I can provide step-by-step guidance once you share the problem!"
  }

  return `📋 **Step-by-Step Solution for ${problem.title}:**

**Step 1: Problem Analysis**
• Input: ${problem.title} problem parameters
• Output: Expected result format
• Constraints: Check the given limits

**Step 2: Algorithm Design**
• Choose appropriate data structure
• Plan the main logic flow
• Consider edge cases

**Step 3: Implementation**
• Write clean, readable code
• Add comments for complex parts
• Test with examples

**Step 4: Optimization**
• Analyze time/space complexity
• Look for optimization opportunities
• Verify correctness`
}

async function generateComplexity(problem: any): Promise<string> {
  const complexities: Record<string, string> = {
    "two-sum": `⚡ **Two Sum Complexity:**

**Time Complexity: O(n)**
• Single pass through the array
• Hash map operations are O(1)

**Space Complexity: O(n)**
• Hash map stores up to n elements
• In worst case, we store all elements

**Trade-off:** We use extra space for better time complexity`,

    default: `⚡ **Complexity Analysis:**

**Time Complexity:**
• Consider all operations in your algorithm
• Nested loops = O(n²), single loop = O(n)
• Sorting = O(n log n)

**Space Complexity:**
• Extra data structures used
• Recursive call stack depth
• Input space usually not counted`,
  }

  return complexities[problem?.slug] || complexities.default
}

async function generateGeneralResponse(message: string, problem: any): Promise<string> {
  if (problem) {
    return `I can see you're working on "${problem.title}" (${problem.difficulty}). 

${message.toLowerCase().includes("help") ? "I'm here to help! You can ask me for:" : "Here's what I can help you with:"}

💡 **"Give me a hint"** - Progressive hints to guide your thinking
🎯 **"What approach should I use?"** - Strategy and algorithm suggestions  
📋 **"Break it down step by step"** - Detailed solution walkthrough
⚡ **"What's the complexity?"** - Time and space complexity analysis

What would you like to explore?`
  }

  return `Hi! I'm your LeetCode AI assistant. I can help you with:

🔍 **Problem Analysis** - Understanding what the problem is asking
💡 **Hints & Tips** - Progressive guidance without spoiling the solution
🧠 **Algorithm Strategies** - Choosing the right approach
📊 **Complexity Analysis** - Time and space complexity explanations

Navigate to a LeetCode problem and I'll provide specific help!`
}
