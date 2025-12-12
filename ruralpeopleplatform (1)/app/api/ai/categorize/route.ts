import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { description, location } = await request.json()

    if (!description) {
      return new Response("Description is required", { status: 400 })
    }

    const systemPrompt = `You are an AI assistant helping categorize citizen requests in rural Tamil Nadu. Based on the request description and location, suggest the most appropriate category from these options:

    - Water Supply
    - Electricity
    - Roads & Transportation
    - Healthcare
    - Education
    - Agriculture
    - Sanitation
    - Housing
    - Employment
    - Other

    Provide only the category name and a brief explanation for your choice.`

    const userPrompt = `Categorize this request:
    Description: ${description}
    Location: ${location || "Not specified"}
    
    Suggest the most appropriate category and explain why.`

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: userPrompt,
      system: systemPrompt,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error categorizing request:", error)
    return new Response("Failed to categorize request", { status: 500 })
  }
}
