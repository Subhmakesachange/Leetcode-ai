"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function DebugPage() {
  const [apiKey, setApiKey] = useState('')
  const [testResult, setTestResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [customMessage, setCustomMessage] = useState('Give me a hint for the Two Sum problem')

  const testGemini = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/test-gemini')
      const data = await response.json()
      setTestResult(JSON.stringify(data, null, 2))
    } catch (error) {
      setTestResult('Error: ' + (error instanceof Error ? error.message : String(error)))
    }
    setLoading(false)
  }

  const testCustomMessage = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/chat/extension', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: customMessage,
          problem: { title: 'Two Sum', difficulty: 'Easy', slug: 'two-sum' },
          userId: 'test-user'
        })
      })
      const data = await response.json()
      setTestResult(JSON.stringify(data, null, 2))
    } catch (error) {
      setTestResult('Error: ' + (error instanceof Error ? error.message : String(error)))
    }
    setLoading(false)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">🔧 LeetCode AI Helper - Debug Page</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>🔑 API Key Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>Current API Key in .env.local: {process.env.GEMINI_API_KEY ? '✅ Set' : '❌ Not Set'}</p>
          <p className="text-sm text-gray-600">
            To test Gemini integration, add your API key to .env.local file
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>🧪 Test Gemini Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={testGemini} disabled={loading}>
            {loading ? 'Testing...' : 'Test Gemini API'}
          </Button>
          
          <div className="space-y-2">
            <label>Custom Message:</label>
            <Textarea 
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Enter your test message..."
            />
            <Button onClick={testCustomMessage} disabled={loading}>
              Test Custom Message
            </Button>
          </div>
          
          {testResult && (
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Result:</h3>
              <pre className="text-sm overflow-auto">{testResult}</pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>📋 Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2">
            <li>Get your Gemini API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-blue-600 hover:underline">Google AI Studio</a></li>
            <li>Add it to your .env.local file: <code className="bg-gray-200 px-2 py-1 rounded">GEMINI_API_KEY=your_key_here</code></li>
            <li>Restart the development server: <code className="bg-gray-200 px-2 py-1 rounded">npm run dev</code></li>
            <li>Test the integration using the button above</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>🐛 Common Issues & Solutions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <strong>❌ API Key Not Working:</strong>
              <p className="text-sm">Make sure your API key is correct and has the right permissions</p>
            </div>
            <div>
              <strong>❌ Extension Shows Hardcoded Responses:</strong>
              <p className="text-sm">Check that the Next.js server is running and accessible from the extension</p>
            </div>
            <div>
              <strong>❌ Problem Detection Failing:</strong>
              <p className="text-sm">Try refreshing the LeetCode page and wait for it to fully load</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
