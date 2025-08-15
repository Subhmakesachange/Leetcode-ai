import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const stats = await DatabaseService.getUserStats(userId)

    // Calculate additional metrics
    const progress = await DatabaseService.getUserProgress(userId)
    const totalHintsUsed = progress.reduce((sum, p) => sum + p.hints_used, 0)
    const totalTimeSpent = progress.reduce((sum, p) => sum + p.time_spent, 0)
    const averageTimePerProblem = progress.length > 0 ? totalTimeSpent / progress.length : 0

    const enhancedStats = {
      ...stats,
      total_hints_used: totalHintsUsed,
      total_time_spent: totalTimeSpent,
      average_time_per_problem: averageTimePerProblem,
    }

    return NextResponse.json(enhancedStats)
  } catch (error) {
    console.error("Failed to fetch user stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
