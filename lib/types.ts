export interface User {
  id: string
  email: string
  name: string
  created_at: string
}

export interface ChatConversation {
  id: number
  user_id: string
  problem_slug: string
  problem_title: string
  problem_difficulty: string
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  conversation_id: number
  role: "user" | "assistant"
  content: string
  message_type: "text" | "hint" | "step" | "solution" | "analysis"
  created_at: string
}

export interface ProblemContext {
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  slug: string
  description: string
  examples: string[]
  constraints: string[]
}

export interface UserProblemProgress {
  id: number
  user_id: string
  problem_slug: string
  problem_title: string
  difficulty: string
  status: "unsolved" | "attempted" | "solved" | "mastered"
  hints_used: number
  attempts: number
  time_spent: number
  first_solved_at?: string
  last_attempted_at: string
}
