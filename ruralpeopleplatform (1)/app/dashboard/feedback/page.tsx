"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Send } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState("")
  const [category, setCategory] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!feedback.trim() || !category) return

    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("district_id")
        .eq("id", user.id)
        .single()

      if (profileError || !profile) {
        throw new Error("Could not fetch user profile")
      }

      let userDistrictId = profile.district_id
      if (!userDistrictId) {
        console.log("[v0] User has no district_id, fetching first available district")
        const { data: firstDistrict } = await supabase.from("districts").select("id").limit(1).single()
        if (firstDistrict) {
          userDistrictId = firstDistrict.id
          // Update user profile with district_id
          await supabase.from("profiles").update({ district_id: userDistrictId }).eq("id", user.id)
          console.log("[v0] Updated user profile with district_id:", userDistrictId)
        } else {
          throw new Error("No districts available in the system")
        }
      }

      const { data: categories, error: categoryError } = await supabase.from("categories").select("id").limit(1)

      if (categoryError || !categories || categories.length === 0) {
        throw new Error("No categories available")
      }

      // Insert feedback into a feedback table (you may need to create this table)
      const { error } = await supabase.from("feedback").insert({
        user_id: user.id,
        category: category,
        message: feedback.trim(),
        created_at: new Date().toISOString(),
      })

      if (error) {
        // If feedback table doesn't exist, we'll create a general request instead
        console.log("Feedback table not found, creating as general request")

        const { error: requestError } = await supabase.from("requests").insert({
          user_id: user.id,
          title: `Feedback: ${category}`,
          description: feedback.trim(),
          category_id: categories[0].id, // Use actual category UUID
          district_id: userDistrictId, // Use the ensured district UUID
          priority: "low",
          status: "pending",
        })

        if (requestError) throw requestError
      }

      setIsSubmitted(true)
      setFeedback("")
      setCategory("")

      setTimeout(() => {
        router.push("/dashboard?success=feedback-submitted")
      }, 2000)
    } catch (error) {
      console.error("Error submitting feedback:", error)
      alert("Failed to submit feedback. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Link href="/dashboard" className="inline-flex items-center text-emerald-600 hover:text-emerald-700">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </div>

          <Card>
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Feedback Submitted!</h2>
              <p className="text-gray-600 mb-6">
                Thank you for your feedback. We appreciate your input and will use it to improve our services.
              </p>
              <div className="space-x-4">
                <Button onClick={() => setIsSubmitted(false)} variant="outline">
                  Submit More Feedback
                </Button>
                <Link href="/dashboard">
                  <Button className="bg-emerald-600 hover:bg-emerald-700">Back to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-emerald-600 hover:text-emerald-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Provide Feedback</h1>
          <p className="text-gray-600 mt-2">Help us improve our services by sharing your thoughts and suggestions</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Share Your Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Feedback Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Feedback</SelectItem>
                    <SelectItem value="website">Website Experience</SelectItem>
                    <SelectItem value="service">Service Quality</SelectItem>
                    <SelectItem value="request-process">Request Process</SelectItem>
                    <SelectItem value="suggestion">Suggestion</SelectItem>
                    <SelectItem value="complaint">Complaint</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Feedback</label>
                <Textarea
                  placeholder="Please share your thoughts, suggestions, or concerns..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={6}
                  className="resize-none"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={isLoading || !feedback.trim() || !category}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {isLoading ? "Submitting..." : "Submit Feedback"}
                  <Send className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
