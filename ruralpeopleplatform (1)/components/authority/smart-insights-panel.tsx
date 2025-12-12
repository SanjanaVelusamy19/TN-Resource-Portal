"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Brain, TrendingUp, BarChart3, Calendar } from "lucide-react"

interface SmartInsightsPanelProps {
  requestsData: any[]
}

export function SmartInsightsPanel({ requestsData }: SmartInsightsPanelProps) {
  const [insights, setInsights] = useState<{
    trends?: string
    comparison?: string
    predictions?: string
  }>({})
  const [loading, setLoading] = useState<{
    trends?: boolean
    comparison?: boolean
    predictions?: boolean
  }>({})

  const generateInsights = async (analysisType: string) => {
    setLoading((prev) => ({ ...prev, [analysisType]: true }))
    setInsights((prev) => ({ ...prev, [analysisType]: "" }))

    try {
      const response = await fetch("/api/ai/smart-insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestData: requestsData,
          analysisType: `${analysisType}_analysis`,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate insights")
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
          setInsights((prev) => ({ ...prev, [analysisType]: fullResponse }))
        }
      }
    } catch (error) {
      console.error("Error generating insights:", error)
      setInsights((prev) => ({
        ...prev,
        [analysisType]: "Error: Failed to generate insights. Please try again.",
      }))
    } finally {
      setLoading((prev) => ({ ...prev, [analysisType]: false }))
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          Smart Insights Dashboard
        </CardTitle>
        <CardDescription>
          AI-powered analytics and predictions for better governance
          <Badge variant="secondary" className="ml-2">
            Powered by Grok AI
          </Badge>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="trends" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="trends" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Trend Analysis
            </TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              District Comparison
            </TabsTrigger>
            <TabsTrigger value="predictions" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Predictive Planning
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trends" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Request Trends & Patterns</h3>
              <Button onClick={() => generateInsights("trend_analysis")} disabled={loading.trends} size="sm">
                {loading.trends ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Generate Analysis"
                )}
              </Button>
            </div>
            {insights.trends && (
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="whitespace-pre-wrap text-sm">{insights.trends}</div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="comparison" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">District Performance Comparison</h3>
              <Button onClick={() => generateInsights("district_comparison")} disabled={loading.comparison} size="sm">
                {loading.comparison ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Comparing...
                  </>
                ) : (
                  "Compare Districts"
                )}
              </Button>
            </div>
            {insights.comparison && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="whitespace-pre-wrap text-sm">{insights.comparison}</div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="predictions" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Future Resource Planning</h3>
              <Button onClick={() => generateInsights("predictive_planning")} disabled={loading.predictions} size="sm">
                {loading.predictions ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Predicting...
                  </>
                ) : (
                  "Generate Predictions"
                )}
              </Button>
            </div>
            {insights.predictions && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="whitespace-pre-wrap text-sm">{insights.predictions}</div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
