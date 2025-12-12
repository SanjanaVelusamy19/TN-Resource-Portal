import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { requestData, analysisType } = await request.json()

    if (!requestData || !analysisType) {
      return new Response("Request data and analysis type are required", { status: 400 })
    }

    let systemPrompt = ""
    let userPrompt = ""

    switch (analysisType) {
      case "trend_analysis":
        systemPrompt = `You are an AI assistant analyzing trends in citizen requests for rural Tamil Nadu government authorities. 
        Identify patterns, seasonal trends, and emerging issues based on request data. Provide actionable insights for policy makers.`

        userPrompt = `Analyze trends in these citizen requests:
        ${JSON.stringify(requestData, null, 2)}
        
        Identify patterns, seasonal trends, and provide policy recommendations.`
        break

      case "district_comparison":
        systemPrompt = `You are an AI assistant comparing service delivery across districts in Tamil Nadu. 
        Analyze request patterns, response times, and completion rates to identify best practices and areas needing improvement.`

        userPrompt = `Compare service delivery across districts:
        ${JSON.stringify(requestData, null, 2)}
        
        Highlight best performing districts and areas needing attention.`
        break

      case "predictive_planning":
        systemPrompt = `You are an AI assistant helping with predictive planning for rural Tamil Nadu services. 
        Based on historical data and current trends, predict future resource needs and potential issues.`

        userPrompt = `Provide predictive insights based on this data:
        ${JSON.stringify(requestData, null, 2)}
        
        Predict future resource needs and potential service gaps.`
        break

      default:
        return new Response("Invalid analysis type", { status: 400 })
    }

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: userPrompt,
      system: systemPrompt,
      maxTokens: 2000,
      temperature: 0.7,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error generating smart insights:", error)
    return new Response("Failed to generate insights", { status: 500 })
  }
}
