import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { userId, problemSlug, difficulty, timeSpent, hintsUsed, action } = await request.json()

    if (!userId || !action) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Log the interaction
    await DatabaseService.logInteraction(userId, problemSlug || "unknown", action, {
      difficulty,
      timeSpent,
      hintsUsed,
    })

    // Update daily stats based on action
    if (action === "solved") {
      await DatabaseService.updateDailyStats(userId, {
        problems_solved: 1,
        problems_attempted: 1,
        hints_used: hintsUsed || 0,
        time_spent: timeSpent || 0,
      })

      // Update problem progress
      if (problemSlug && difficulty) {
        await DatabaseService.updateProblemProgress(userId, problemSlug, problemSlug, difficulty, {
          status: "solved",
          hints_used: hintsUsed || 0,
          time_spent: timeSpent || 0,
          first_solved_at: new Date().toISOString(),
        })
      }
    } else if (action === "hint_used") {
      await DatabaseService.updateDailyStats(userId, {
        hints_used: 1,
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to track analytics:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
