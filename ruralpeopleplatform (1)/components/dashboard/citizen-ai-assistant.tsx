"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Loader2, MessageCircle, Send } from "lucide-react"

interface CitizenAIAssistantProps {
  userProfile?: any
}

export function CitizenAIAssistant({ userProfile }: CitizenAIAssistantProps) {
  const [question, setQuestion] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [conversationHistory, setConversationHistory] = useState<
    Array<{
      question: string
      answer: string
      timestamp: Date
    }>
  >([])

  const askQuestion = async () => {
    if (!question.trim()) return

    setLoading(true)
    setResponse("")

    try {
      const response = await fetch("/api/ai/citizen-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          userContext: userProfile,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get assistance")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullResponse += chunk
          setResponse(fullResponse)
        }
      }

      // Add to conversation history
      setConversationHistory((prev) => [
        ...prev,
        {
          question,
          answer: fullResponse,
          timestamp: new Date(),
        },
      ])

      setQuestion("")
    } catch (error) {
      console.error("Error getting assistance:", error)
      setResponse("Sorry, I couldn't process your question right now. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      askQuestion()
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-blue-600" />
          AI Assistant
        </CardTitle>
        <CardDescription>
          Get help with government services and procedures
          <Badge variant="secondary" className="ml-2">
            Powered by Grok AI
          </Badge>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Conversation History */}
        {conversationHistory.length > 0 && (
          <div className="max-h-60 overflow-y-auto space-y-3 border rounded-lg p-3 bg-gray-50">
            {conversationHistory.slice(-3).map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="bg-blue-100 p-2 rounded text-sm">
                  <strong>You:</strong> {item.question}
                </div>
                <div className="bg-white p-2 rounded text-sm border">
                  <strong>Assistant:</strong> {item.answer}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Current Response */}
        {response && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="whitespace-pre-wrap text-sm">{response}</div>
          </div>
        )}

        {/* Input Area */}
        <div className="flex gap-2">
          <Input
            placeholder="Ask about government services, schemes, or procedures..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <Button onClick={askQuestion} disabled={loading || !question.trim()} size="sm">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>

        {/* Quick Questions */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setQuestion("How do I apply for a ration card?")}
            disabled={loading}
          >
            Ration Card
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setQuestion("What documents do I need for land registration?")}
            disabled={loading}
          >
            Land Registration
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setQuestion("How can I check my pension status?")}
            disabled={loading}
          >
            Pension Status
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
