import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { userId, problemSlug, problemTitle, difficulty } = await request.json()

    if (!userId || !problemSlug || !problemTitle || !difficulty) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const conversation = await DatabaseService.createConversation(userId, problemSlug, problemTitle, difficulty)

    return NextResponse.json(conversation)
  } catch (error) {
    console.error("Failed to create conversation:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const conversations = await DatabaseService.getUserConversations(userId)
    return NextResponse.json(conversations)
  } catch (error) {
    console.error("Failed to fetch conversations:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
