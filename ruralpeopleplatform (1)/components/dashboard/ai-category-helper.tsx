"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface AICategoryHelperProps {
  description: string
  location: string
  onSuggestion: (category: string) => void
}

export function AICategoryHelper({ description, location, onSuggestion }: AICategoryHelperProps) {
  const [suggestion, setSuggestion] = useState("")
  const [loading, setLoading] = useState(false)

  const getSuggestion = async () => {
    if (!description.trim()) return

    setLoading(true)
    setSuggestion("")

    try {
      const response = await fetch("/api/ai/categorize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description, location }),
      })

      if (!response.ok) {
        throw new Error("Failed to get category suggestion")
      }

      // Handle streaming response
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullResponse = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullResponse += chunk
          setSuggestion(fullResponse)
        }
      }
    } catch (error) {
      console.error("Error getting category suggestion:", error)
      setSuggestion("Error: Failed to get category suggestion. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-emerald-200 bg-emerald-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm text-emerald-700">
          <Brain className="h-4 w-4" />
          AI Category Helper
        </CardTitle>
        <CardDescription className="text-xs text-emerald-600">
          Get AI-powered category suggestions for your request
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={getSuggestion}
          disabled={loading || !description.trim()}
          size="sm"
          className="w-full bg-emerald-600 hover:bg-emerald-700"
        >
          {loading ? (
            <>
              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
              Getting Suggestion...
            </>
          ) : (
            "Suggest Category"
          )}
        </Button>
        {suggestion && (
          <div className="text-xs bg-white p-3 rounded-md border border-emerald-200">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-emerald-700">
                AI Suggestion
              </Badge>
            </div>
            <div className="whitespace-pre-wrap text-emerald-800">{suggestion}</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
