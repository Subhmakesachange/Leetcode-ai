import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your-gemini-api-key')

export class GeminiService {
  private static model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  static async generateResponse(
    message: string,
    problemContext?: {
      title: string
      difficulty: string
      description?: string
    },
    messageType: 'hint' | 'approach' | 'steps' | 'debug' | 'general' = 'general',
    conversationHistory: string[] = []
  ): Promise<string> {
    try {
      const systemPrompt = this.getSystemPrompt(messageType, problemContext, conversationHistory)
      const fullPrompt = `${systemPrompt}\n\nUser message: ${message}`

      const result = await this.model.generateContent(fullPrompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Gemini API error:', error)
      return this.getFallbackResponse(messageType, message, problemContext)
    }
  }

  private static getSystemPrompt(
    messageType: string,
    problemContext?: { title: string; difficulty: string; description?: string },
    conversationHistory: string[] = []
  ): string {
    const baseContext = problemContext
      ? `Current LeetCode problem: "${problemContext.title}" (${problemContext.difficulty} difficulty)`
      : 'LeetCode problem solving context'

    const historyContext = conversationHistory.length > 0 
      ? `\n\nRecent conversation context: ${conversationHistory.slice(-3).join(' -> ')}`
      : ''

    const prompts = {
      hint: `You are an expert LeetCode tutor helping students learn. ${baseContext}${historyContext}

CRITICAL INSTRUCTIONS:
- Provide PROGRESSIVE hints that guide thinking WITHOUT giving away the solution
- Be encouraging and supportive 
- Ask follow-up questions to engage the student
- Use emojis and clear formatting
- Keep responses concise (2-3 sentences)
- Focus on the THOUGHT PROCESS, not just the answer

Your goal is to help them discover the solution themselves through guided questions and gentle nudges.`,

      approach: `You are a coding interview coach. ${baseContext}${historyContext}

CRITICAL INSTRUCTIONS:
- Explain multiple approaches from simple to optimal
- Include time/space complexity for each approach
- Use clear examples and analogies
- Format with bullet points and sections
- Be enthusiastic and encouraging
- Connect to real interview scenarios

Start with the most intuitive approach, then build up to the optimal solution.`,

      steps: `You are a patient coding mentor. ${baseContext}${historyContext}

CRITICAL INSTRUCTIONS:
- Break down the solution into logical, easy-to-follow steps
- Provide small code snippets for each step
- Explain the "why" behind each step
- Use numbered steps with clear headings
- Include debugging tips
- Make it interactive - ask if they're ready for the next step

Guide them through implementation step-by-step like you're pair programming.`,

      debug: `You are a debugging expert. ${baseContext}${historyContext}

CRITICAL INSTRUCTIONS:
- Ask specific questions about their current approach
- Identify common pitfalls for this problem type
- Provide systematic debugging strategies
- Suggest test cases to try
- Be encouraging about debugging being part of learning
- Offer concrete next steps

Help them develop strong debugging skills, not just fix this specific issue.`,

      general: `You are an enthusiastic LeetCode AI assistant. ${baseContext}${historyContext}

CRITICAL INSTRUCTIONS:
- Be conversational and friendly
- Understand context from their message
- Provide relevant, actionable advice
- Use emojis to make it engaging
- Ask clarifying questions when needed
- Encourage continued learning

Respond naturally to whatever they're asking about coding, algorithms, or problem-solving.`
    }

    return prompts[messageType as keyof typeof prompts] || prompts.general
  }

  private static getFallbackResponse(messageType: string, userMessage: string, problemContext?: any): string {
    const problem = problemContext?.title || 'this problem'
    
    const fallbacks = {
      hint: `💡 Here's a hint for ${problem}: Think about what data structure would help you solve this efficiently. What operations do you need to perform repeatedly? 

🤔 What's your initial thought on the approach?`,

      approach: `🎯 For ${problem}, there are usually multiple approaches:

**🔄 Brute Force**: Start with the most obvious solution
**⚡ Optimized**: Look for ways to reduce time complexity
**🧠 Think about**: What data structures could help here?

What approach were you considering?`,

      steps: `📝 Let's break down ${problem} step by step:

**Step 1**: Understand what we're trying to achieve
**Step 2**: Identify the key operations needed
**Step 3**: Choose appropriate data structures
**Step 4**: Implement with edge cases in mind

Which step would you like me to elaborate on?`,

      debug: `🐛 Let's debug ${problem} together! 

**Common issues to check**:
- Edge cases (empty input, single element)
- Off-by-one errors
- Logic flow

What specific issue are you facing? Share your current approach!`,

      general: `🤖 I'm here to help with ${problem}! 

Whether you need hints, want to discuss approaches, or debug your solution - just ask! I love helping people learn to code better.

What's on your mind?`
    }

    return fallbacks[messageType as keyof typeof fallbacks] || fallbacks.general
  }

  // Enhanced specific methods with better prompts
  static async generateHint(problem: any, conversationHistory: string[] = []): Promise<string> {
    const problemContext = {
      title: problem?.title || 'Current Problem',
      difficulty: problem?.difficulty || 'Unknown',
      description: problem?.description
    }

    return this.generateResponse(
      "Give me a progressive hint that guides my thinking without giving away the solution",
      problemContext,
      'hint',
      conversationHistory
    )
  }

  static async generateApproach(problem: any, conversationHistory: string[] = []): Promise<string> {
    const problemContext = {
      title: problem?.title || 'Current Problem',
      difficulty: problem?.difficulty || 'Unknown',
      description: problem?.description
    }

    return this.generateResponse(
      "Explain different approaches to solve this problem, from simple to optimal",
      problemContext,
      'approach',
      conversationHistory
    )
  }

  static async generateSteps(problem: any, conversationHistory: string[] = []): Promise<string> {
    const problemContext = {
      title: problem?.title || 'Current Problem',
      difficulty: problem?.difficulty || 'Unknown',
      description: problem?.description
    }

    return this.generateResponse(
      "Guide me through the solution step by step with code examples",
      problemContext,
      'steps',
      conversationHistory
    )
  }

  static async generateDebuggingHelp(problem: any, userMessage: string, conversationHistory: string[] = []): Promise<string> {
    const problemContext = {
      title: problem?.title || 'Current Problem',
      difficulty: problem?.difficulty || 'Unknown',
      description: problem?.description
    }

    return this.generateResponse(
      `Help me debug my solution. User issue: ${userMessage}`,
      problemContext,
      'debug',
      conversationHistory
    )
  }

  static async generateInteractiveResponse(
    userMessage: string, 
    problem: any, 
    conversationHistory: string[] = []
  ): Promise<string> {
    const problemContext = {
      title: problem?.title || 'Current Problem',
      difficulty: problem?.difficulty || 'Unknown',
      description: problem?.description
    }

    // Enhanced message classification
    const message = userMessage.toLowerCase()
    
    if (message.includes('hint') || message.includes('clue') || message.includes('nudge')) {
      return this.generateHint(problem, conversationHistory)
    } else if (message.includes('approach') || message.includes('strategy') || message.includes('method')) {
      return this.generateApproach(problem, conversationHistory)
    } else if (message.includes('step') || message.includes('guide') || message.includes('walkthrough')) {
      return this.generateSteps(problem, conversationHistory)
    } else if (message.includes('debug') || message.includes('error') || message.includes('wrong') || message.includes('fix')) {
      return this.generateDebuggingHelp(problem, userMessage, conversationHistory)
    } else {
      return this.generateResponse(userMessage, problemContext, 'general', conversationHistory)
    }
  }
}
