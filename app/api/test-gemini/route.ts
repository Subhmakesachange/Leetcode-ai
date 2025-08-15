import { GeminiService } from '@/lib/gemini-service'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const testResponse = await GeminiService.generateResponse(
      "Give me a hint for the Two Sum problem",
      {
        title: "Two Sum",
        difficulty: "Easy"
      },
      'hint'
    )

    return NextResponse.json({ 
      success: true, 
      response: testResponse,
      message: "Gemini integration is working!"
    })
  } catch (error) {
    console.error('Gemini test failed:', error)
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error',
      message: "Gemini integration failed - check your API key"
    })
  }
}
