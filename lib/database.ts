import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export interface User {
  id: string
  email: string
  name: string
  password_hash?: string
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
  id: number
  conversation_id: number
  role: "user" | "assistant"
  content: string
  message_type: "text" | "hint" | "step" | "solution" | "analysis"
  created_at: string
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

export class DatabaseService {
  // User operations
  static async getUser(userId: string): Promise<User | null> {
    const result = await sql`
      SELECT * FROM neon_auth.users_sync WHERE id = ${userId}
    `
    return result[0] || null
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    const result = await sql`
      SELECT * FROM neon_auth.users_sync WHERE email = ${email}
    `
    return result[0] || null
  }

  static async createUser(userData: Omit<User, "created_at"> & { password_hash: string }): Promise<User> {
    const result = await sql`
      INSERT INTO neon_auth.users_sync (id, email, name, raw_json)
      VALUES (${userData.id}, ${userData.email}, ${userData.name}, ${JSON.stringify({ password_hash: userData.password_hash })})
      RETURNING id, email, name, created_at
    `
    return result[0]
  }

  // Chat operations
  static async createConversation(
    userId: string,
    problemSlug: string,
    problemTitle: string,
    difficulty: string,
  ): Promise<ChatConversation> {
    const result = await sql`
      INSERT INTO chat_conversations (user_id, problem_slug, problem_title, problem_difficulty)
      VALUES (${userId}, ${problemSlug}, ${problemTitle}, ${difficulty})
      RETURNING *
    `
    return result[0]
  }

  static async getConversation(userId: string, problemSlug: string): Promise<ChatConversation | null> {
    const result = await sql`
      SELECT * FROM chat_conversations 
      WHERE user_id = ${userId} AND problem_slug = ${problemSlug}
      ORDER BY updated_at DESC
      LIMIT 1
    `
    return result[0] || null
  }

  static async addMessage(
    conversationId: number,
    role: "user" | "assistant",
    content: string,
    messageType = "text",
  ): Promise<ChatMessage> {
    const result = await sql`
      INSERT INTO chat_messages (conversation_id, role, content, message_type)
      VALUES (${conversationId}, ${role}, ${content}, ${messageType})
      RETURNING *
    `

    // Update conversation timestamp
    await sql`
      UPDATE chat_conversations 
      SET updated_at = NOW() 
      WHERE id = ${conversationId}
    `

    return result[0]
  }

  static async getMessages(conversationId: number): Promise<ChatMessage[]> {
    const result = await sql`
      SELECT * FROM chat_messages 
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at ASC
    `
    return result
  }

  static async getUserConversations(userId: string): Promise<ChatConversation[]> {
    const result = await sql`
      SELECT * FROM chat_conversations 
      WHERE user_id = ${userId}
      ORDER BY updated_at DESC
    `
    return result
  }

  // Progress tracking
  static async updateProblemProgress(
    userId: string,
    problemSlug: string,
    problemTitle: string,
    difficulty: string,
    updates: Partial<UserProblemProgress>,
  ): Promise<UserProblemProgress> {
    const result = await sql`
      INSERT INTO user_problem_progress (user_id, problem_slug, problem_title, difficulty, status, hints_used, attempts, time_spent, first_solved_at, last_attempted_at)
      VALUES (
        ${userId}, 
        ${problemSlug}, 
        ${problemTitle}, 
        ${difficulty}, 
        ${updates.status || "attempted"}, 
        ${updates.hints_used || 0}, 
        ${updates.attempts || 1}, 
        ${updates.time_spent || 0}, 
        ${updates.first_solved_at || null}, 
        NOW()
      )
      ON CONFLICT (user_id, problem_slug) 
      DO UPDATE SET
        status = EXCLUDED.status,
        hints_used = user_problem_progress.hints_used + EXCLUDED.hints_used,
        attempts = user_problem_progress.attempts + 1,
        time_spent = user_problem_progress.time_spent + EXCLUDED.time_spent,
        first_solved_at = COALESCE(user_problem_progress.first_solved_at, EXCLUDED.first_solved_at),
        last_attempted_at = NOW()
      RETURNING *
    `
    return result[0]
  }

  static async getUserProgress(userId: string): Promise<UserProblemProgress[]> {
    const result = await sql`
      SELECT * FROM user_problem_progress 
      WHERE user_id = ${userId}
      ORDER BY last_attempted_at DESC
    `
    return result
  }

  static async getUserStats(userId: string): Promise<{
    total_solved: number
    total_attempted: number
    current_streak: number
    easy_solved: number
    medium_solved: number
    hard_solved: number
  }> {
    const result = await sql`
      SELECT 
        COUNT(CASE WHEN status = 'solved' OR status = 'mastered' THEN 1 END) as total_solved,
        COUNT(*) as total_attempted,
        COUNT(CASE WHEN status = 'solved' AND difficulty = 'Easy' THEN 1 END) as easy_solved,
        COUNT(CASE WHEN status = 'solved' AND difficulty = 'Medium' THEN 1 END) as medium_solved,
        COUNT(CASE WHEN status = 'solved' AND difficulty = 'Hard' THEN 1 END) as hard_solved
      FROM user_problem_progress 
      WHERE user_id = ${userId}
    `

    // Calculate current streak (simplified)
    const streakResult = await sql`
      SELECT COUNT(*) as current_streak
      FROM user_daily_stats 
      WHERE user_id = ${userId} AND problems_solved > 0
      ORDER BY date DESC
    `

    return {
      ...result[0],
      current_streak: streakResult[0]?.current_streak || 0,
    }
  }

  // Analytics
  static async logInteraction(userId: string, problemSlug: string, interactionType: string, data?: any): Promise<void> {
    await sql`
      INSERT INTO problem_interactions (user_id, problem_slug, interaction_type, interaction_data)
      VALUES (${userId}, ${problemSlug}, ${interactionType}, ${JSON.stringify(data || {})})
    `
  }

  static async updateDailyStats(
    userId: string,
    updates: {
      problems_solved?: number
      problems_attempted?: number
      hints_used?: number
      time_spent?: number
    },
  ): Promise<void> {
    const today = new Date().toISOString().split("T")[0]

    await sql`
      INSERT INTO user_daily_stats (user_id, date, problems_solved, problems_attempted, hints_used, time_spent)
      VALUES (
        ${userId}, 
        ${today}, 
        ${updates.problems_solved || 0}, 
        ${updates.problems_attempted || 0}, 
        ${updates.hints_used || 0}, 
        ${updates.time_spent || 0}
      )
      ON CONFLICT (user_id, date) 
      DO UPDATE SET
        problems_solved = user_daily_stats.problems_solved + EXCLUDED.problems_solved,
        problems_attempted = user_daily_stats.problems_attempted + EXCLUDED.problems_attempted,
        hints_used = user_daily_stats.hints_used + EXCLUDED.hints_used,
        time_spent = user_daily_stats.time_spent + EXCLUDED.time_spent
    `
  }

  static async getDailyActivity(userId: string, days = 30): Promise<any[]> {
    const result = await sql`
      SELECT 
        date,
        problems_solved,
        problems_attempted,
        hints_used,
        time_spent
      FROM user_daily_stats 
      WHERE user_id = ${userId} 
        AND date >= CURRENT_DATE - INTERVAL '${days} days'
      ORDER BY date ASC
    `

    // Fill in missing dates with zeros
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const filledData = []
    for (let i = 0; i < days; i++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + i)
      const dateStr = currentDate.toISOString().split("T")[0]

      const existingData = result.find((r) => r.date === dateStr)
      filledData.push({
        date: dateStr,
        problems_solved: existingData?.problems_solved || 0,
        problems_attempted: existingData?.problems_attempted || 0,
        hints_used: existingData?.hints_used || 0,
        time_spent: existingData?.time_spent || 0,
      })
    }

    return filledData
  }
}
