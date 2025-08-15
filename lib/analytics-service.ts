interface UserStats {
  total_solved: number
  total_attempted: number
  current_streak: number
  easy_solved: number
  medium_solved: number
  hard_solved: number
  total_hints_used: number
  total_time_spent: number
  average_time_per_problem: number
}

interface DailyActivity {
  date: string
  problems_solved: number
  problems_attempted: number
  hints_used: number
  time_spent: number
}

interface LearningInsight {
  type: "strength" | "weakness" | "recommendation"
  title: string
  description: string
  action?: string
}

export class AnalyticsService {
  static async getUserStats(userId: string): Promise<UserStats> {
    const response = await fetch(`/api/analytics/stats?userId=${userId}`)

    if (!response.ok) {
      throw new Error("Failed to fetch user stats")
    }

    return response.json()
  }

  static async getDailyActivity(userId: string, days = 30): Promise<DailyActivity[]> {
    const response = await fetch(`/api/analytics/activity?userId=${userId}&days=${days}`)

    if (!response.ok) {
      throw new Error("Failed to fetch daily activity")
    }

    return response.json()
  }

  static async getLearningInsights(userId: string): Promise<LearningInsight[]> {
    const response = await fetch(`/api/analytics/insights?userId=${userId}`)

    if (!response.ok) {
      throw new Error("Failed to fetch learning insights")
    }

    return response.json()
  }

  static async trackProblemSolved(
    userId: string,
    problemSlug: string,
    difficulty: string,
    timeSpent: number,
    hintsUsed: number,
  ): Promise<void> {
    await fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        problemSlug,
        difficulty,
        timeSpent,
        hintsUsed,
        action: "solved",
      }),
    })
  }

  static async trackHintUsed(userId: string, problemSlug: string): Promise<void> {
    await fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        problemSlug,
        action: "hint_used",
      }),
    })
  }

  static async updateDailyGoal(userId: string, goal: number): Promise<void> {
    await fetch("/api/analytics/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        dailyGoal: goal,
      }),
    })
  }
}
