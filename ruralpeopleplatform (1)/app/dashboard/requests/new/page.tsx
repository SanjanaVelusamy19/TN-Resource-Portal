"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LocationPicker } from "@/components/map/location-picker"
import { AICategoryHelper } from "@/components/dashboard/ai-category-helper"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface Category {
  id: string
  name: string
  description: string
}

interface District {
  id: string
  name: string
}

export default function NewRequestPage() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    districtId: "",
    locationAddress: "",
    locationLat: null as number | null,
    locationLng: null as number | null,
    priority: "medium" as "low" | "medium" | "high" | "urgent",
  })
  const [categories, setCategories] = useState<Category[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  console.log("[v0] New Request Page is loading...")

  useEffect(() => {
    console.log("[v0] New Request Page mounted, fetching categories and districts...")

    const fetchData = async () => {
      try {
        // Fetch categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from("categories")
          .select("id, name, description")
          .order("name")

        // Fetch districts
        const { data: districtsData, error: districtsError } = await supabase
          .from("districts")
          .select("id, name")
          .order("name")

        if (categoriesError) {
          console.log("[v0] Error fetching categories:", categoriesError)
        } else {
          console.log("[v0] Categories fetched successfully:", categoriesData?.length)
        }

        if (districtsError) {
          console.log("[v0] Error fetching districts:", districtsError)
        } else {
          console.log("[v0] Districts fetched successfully:", districtsData?.length)
        }

        if (categoriesData) setCategories(categoriesData)
        if (districtsData) setDistricts(districtsData)
      } catch (error) {
        console.log("[v0] Error in fetchData:", error)
      }
    }

    fetchData()
  }, [supabase])

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setFormData({
      ...formData,
      locationAddress: location.address,
      locationLat: location.lat,
      locationLng: location.lng,
    })
  }

  const handleCategorySuggestion = (suggestedCategory: string) => {
    // Find matching category by name
    const matchingCategory = categories.find(
      (cat) =>
        cat.name.toLowerCase().includes(suggestedCategory.toLowerCase()) ||
        suggestedCategory.toLowerCase().includes(cat.name.toLowerCase()),
    )

    if (matchingCategory) {
      setFormData({ ...formData, categoryId: matchingCategory.id })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const { error: insertError } = await supabase.from("requests").insert({
        title: formData.title,
        description: formData.description,
        category_id: formData.categoryId,
        user_id: user.id,
        district_id: formData.districtId,
        location_address: formData.locationAddress || null,
        location_lat: formData.locationLat,
        location_lng: formData.locationLng,
        priority: formData.priority,
        status: "pending",
      })

      if (insertError) throw insertError

      router.push("/dashboard?success=request-submitted")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="fixed top-4 right-4 bg-blue-500 text-white px-3 py-1 rounded text-sm z-50">
        New Request Page Loaded
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-emerald-600 hover:text-emerald-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Submit New Request</CardTitle>
            <p className="text-gray-600">Describe the resource or service you need assistance with</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Request Title</Label>
                <Input
                  id="title"
                  placeholder="Brief description of your request"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about your request..."
                  required
                  rows={6}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {formData.description.trim() && (
                <AICategoryHelper
                  description={formData.description}
                  location={formData.locationAddress}
                  onSuggestion={handleCategorySuggestion}
                />
              )}

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Select
                  value={formData.districtId}
                  onValueChange={(value) => setFormData({ ...formData, districtId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district.id} value={district.id}>
                        {district.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority Level</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: "low" | "medium" | "high" | "urgent") =>
                    setFormData({ ...formData, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <LocationPicker
                onLocationSelect={handleLocationSelect}
                initialLocation={
                  formData.locationLat && formData.locationLng
                    ? {
                        lat: formData.locationLat,
                        lng: formData.locationLng,
                        address: formData.locationAddress,
                      }
                    : null
                }
              />

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">{error}</div>
              )}

              <div className="flex gap-4">
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                  {isLoading ? "Submitting..." : "Submit Request"}
                </Button>
                <Link href="/dashboard">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
