import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"
import { cookies } from "next/headers"
import { verify } from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "No token" }, { status: 401 })
    }

    const decoded = verify(token, JWT_SECRET) as { userId: string }
    const user = await DatabaseService.getUser(decoded.userId)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 401 })
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
    })
  } catch (error) {
    console.error("Session error:", error)
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }
}
