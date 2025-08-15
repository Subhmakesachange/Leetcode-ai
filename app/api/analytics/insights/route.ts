import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Generate personalized insights based on user data
    const stats = await DatabaseService.getUserStats(userId)
    const progress = await DatabaseService.getUserProgress(userId)

    const insights = []

    // Strength analysis
    if (stats.easy_solved > stats.medium_solved * 2) {
      insights.push({
        type: "strength",
        title: "Easy Problem Master",
        description:
          "You're excelling at easy problems! You've solved significantly more easy problems than medium ones.",
        action: "Try more medium problems",
      })
    }

    // Weakness analysis
    if (stats.hard_solved === 0 && stats.total_solved > 10) {
      insights.push({
        type: "weakness",
        title: "Hard Problem Challenge",
        description: "You haven't tackled any hard problems yet. These are great for interview preparation!",
        action: "Start with easier hard problems",
      })
    }

    // Streak recommendations
    if (stats.current_streak < 3) {
      insights.push({
        type: "recommendation",
        title: "Build Consistency",
        description: "Regular practice is key to improvement. Try to solve at least one problem daily.",
        action: "Set a daily goal",
      })
    } else if (stats.current_streak >= 7) {
      insights.push({
        type: "strength",
        title: "Consistency Champion",
        description: `Amazing! You've maintained a ${stats.current_streak}-day streak. Keep up the excellent work!`,
      })
    }

    // Hint usage analysis
    const avgHintsPerProblem =
      progress.length > 0 ? progress.reduce((sum, p) => sum + p.hints_used, 0) / progress.length : 0

    if (avgHintsPerProblem > 2) {
      insights.push({
        type: "recommendation",
        title: "Independent Problem Solving",
        description:
          "You're using quite a few hints. Try spending more time thinking through problems before asking for help.",
        action: "Practice pattern recognition",
      })
    } else if (avgHintsPerProblem < 0.5) {
      insights.push({
        type: "strength",
        title: "Independent Learner",
        description: "Great job solving problems with minimal hints! You're developing strong problem-solving skills.",
      })
    }

    // Progress recommendations
    if (stats.total_solved < 50) {
      insights.push({
        type: "recommendation",
        title: "Foundation Building",
        description: "Focus on building a strong foundation with easy and medium problems before tackling harder ones.",
        action: "Practice fundamental patterns",
      })
    }

    return NextResponse.json(insights)
  } catch (error) {
    console.error("Failed to generate insights:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
