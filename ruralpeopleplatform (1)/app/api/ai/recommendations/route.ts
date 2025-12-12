import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { requestId, requestData, action } = await request.json()

    if (!requestData || !action) {
      return new Response("Request data and action are required", { status: 400 })
    }

    let systemPrompt = ""
    let userPrompt = ""

    switch (action) {
      case "priority_assessment":
        systemPrompt =
          "You are an AI assistant helping government authorities assess the priority of citizen requests in rural Tamil Nadu. Analyze the request and provide a priority level (High, Medium, Low) with reasoning based on urgency, impact on community, and resource requirements."
        userPrompt = `Assess the priority of this request:
        Category: ${requestData.category}
        Description: ${requestData.description}
        Location: ${requestData.location}
        District: ${requestData.district}
        Current Status: ${requestData.status}
        
        Provide a priority assessment with clear reasoning.`
        break

      case "resolution_suggestions":
        systemPrompt =
          "You are an AI assistant helping government authorities find solutions for citizen requests in rural Tamil Nadu. Provide practical, actionable recommendations considering local resources, government programs, and community involvement."
        userPrompt = `Suggest solutions for this request:
        Category: ${requestData.category}
        Description: ${requestData.description}
        Location: ${requestData.location}
        District: ${requestData.district}
        Priority: ${requestData.priority}
        
        Provide specific, actionable recommendations for resolution.`
        break

      case "resource_allocation":
        systemPrompt =
          "You are an AI assistant helping government authorities allocate resources efficiently for citizen requests in rural Tamil Nadu. Consider budget constraints, available personnel, equipment needs, and timeline for implementation."
        userPrompt = `Recommend resource allocation for this request:
        Category: ${requestData.category}
        Description: ${requestData.description}
        Location: ${requestData.location}
        District: ${requestData.district}
        Priority: ${requestData.priority}
        
        Suggest required resources, estimated costs, and implementation timeline.`
        break

      default:
        return new Response("Invalid action type", { status: 400 })
    }

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: userPrompt,
      system: systemPrompt,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error generating AI recommendations:", error)
    return new Response("Failed to generate recommendations", { status: 500 })
  }
}
