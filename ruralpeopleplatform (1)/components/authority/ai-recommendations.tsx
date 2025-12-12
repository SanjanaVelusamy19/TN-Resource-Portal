"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Brain, AlertTriangle, Lightbulb, Calculator } from "lucide-react"

interface AIRecommendationsProps {
  requestData: {
    id: string
    category: string
    description: string
    location: string
    district: string
    status: string
    priority: string
  }
}

export function AIRecommendations({ requestData }: AIRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<{
    priority?: string
    resolution?: string
    resources?: string
  }>({})
  const [loading, setLoading] = useState<{
    priority?: boolean
    resolution?: boolean
    resources?: boolean
  }>({})

  const generateRecommendation = async (action: string) => {
    setLoading((prev) => ({ ...prev, [action]: true }))
    setRecommendations((prev) => ({ ...prev, [action]: "" }))

    try {
      const response = await fetch("/api/ai/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestData,
          action: `${action}_${action === "priority" ? "assessment" : action === "resolution" ? "suggestions" : "allocation"}`,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI recommendations")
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
          setRecommendations((prev) => ({ ...prev, [action]: fullResponse }))
        }
      }
    } catch (error) {
      console.error("Error getting AI recommendations:", error)
      setRecommendations((prev) => ({
        ...prev,
        [action]: "Error: Failed to generate recommendations. Please try again.",
      }))
    } finally {
      setLoading((prev) => ({ ...prev, [action]: false }))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold">AI Recommendations</h3>
        <Badge variant="secondary">Powered by Grok AI</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
        {/* Priority Assessment */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Priority Assessment
            </CardTitle>
            <CardDescription className="text-xs">AI analysis of request urgency and impact</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => generateRecommendation("priority")}
              disabled={loading.priority}
              size="sm"
              className="w-full"
            >
              {loading.priority ? (
                <>
                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Assess Priority"
              )}
            </Button>
            {recommendations.priority && (
              <div className="text-xs bg-orange-50 p-3 rounded-md border">
                <div className="whitespace-pre-wrap">{recommendations.priority}</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resolution Suggestions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Lightbulb className="h-4 w-4 text-green-500" />
              Resolution Suggestions
            </CardTitle>
            <CardDescription className="text-xs">AI-powered solutions and action plans</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => generateRecommendation("resolution")}
              disabled={loading.resolution}
              size="sm"
              className="w-full"
            >
              {loading.resolution ? (
                <>
                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                "Get Solutions"
              )}
            </Button>
            {recommendations.resolution && (
              <div className="text-xs bg-green-50 p-3 rounded-md border">
                <div className="whitespace-pre-wrap">{recommendations.resolution}</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resource Allocation */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Calculator className="h-4 w-4 text-blue-500" />
              Resource Allocation
            </CardTitle>
            <CardDescription className="text-xs">Budget and resource planning assistance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => generateRecommendation("resources")}
              disabled={loading.resources}
              size="sm"
              className="w-full"
            >
              {loading.resources ? (
                <>
                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                "Plan Resources"
              )}
            </Button>
            {recommendations.resources && (
              <div className="text-xs bg-blue-50 p-3 rounded-md border">
                <div className="whitespace-pre-wrap">{recommendations.resources}</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
