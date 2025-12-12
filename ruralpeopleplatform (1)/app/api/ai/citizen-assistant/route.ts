import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { question, userContext } = await request.json()

    if (!question) {
      return new Response("Question is required", { status: 400 })
    }

    const systemPrompt = `You are a helpful AI assistant for citizens of rural Tamil Nadu, India. 
    You help citizens understand government services, eligibility criteria, application processes, and provide guidance on submitting effective requests.
    
    Key areas you can help with:
    - Government schemes and benefits
    - Application procedures
    - Document requirements
    - Service delivery timelines
    - Contact information for departments
    - Rights and entitlements
    
    Always provide accurate, helpful information in a friendly and accessible manner. If you're unsure about specific details, advise the citizen to contact the relevant government office.`

    const userPrompt = `Citizen Question: ${question}
    
    ${userContext ? `Context: ${JSON.stringify(userContext)}` : ""}
    
    Please provide helpful guidance for this citizen's query about government services in Tamil Nadu.`

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: userPrompt,
      system: systemPrompt,
      maxTokens: 1500,
      temperature: 0.3,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error in citizen assistant:", error)
    return new Response("Failed to get assistance", { status: 500 })
  }
}
