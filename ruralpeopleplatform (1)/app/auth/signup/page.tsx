"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

interface District {
  id: string
  name: string
  code: string
}

export default function SignupPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    phone: "",
    role: "citizen" as "citizen" | "authority",
    districtId: "",
  })
  const [districts, setDistricts] = useState<District[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [districtsLoading, setDistrictsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Fetch districts for the dropdown
    const fetchDistricts = async () => {
      console.log("[v0] Fetching districts...")
      setDistrictsLoading(true)
      const supabase = createClient()
      const { data, error } = await supabase.from("districts").select("id, name, code").order("name")

      console.log("[v0] Districts query result:", { data, error })

      if (data && data.length > 0) {
        console.log("[v0] Using database districts:", data)
        setDistricts(data)
      } else {
        console.log("[v0] Using fallback districts")
        const fallbackDistricts = [
          { id: "dist_1", name: "Chennai", code: "CHN" },
          { id: "dist_2", name: "Coimbatore", code: "CBE" },
          { id: "dist_3", name: "Madurai", code: "MDU" },
          { id: "dist_4", name: "Tiruchirappalli", code: "TRC" },
          { id: "dist_5", name: "Salem", code: "SLM" },
          { id: "dist_6", name: "Tirunelveli", code: "TVL" },
          { id: "dist_7", name: "Erode", code: "ERD" },
          { id: "dist_8", name: "Vellore", code: "VLR" },
          { id: "dist_9", name: "Thoothukudi", code: "TDK" },
          { id: "dist_10", name: "Dindigul", code: "DGL" },
          { id: "dist_11", name: "Thanjavur", code: "TJV" },
          { id: "dist_12", name: "Kanchipuram", code: "KCP" },
          { id: "dist_13", name: "Cuddalore", code: "CDL" },
          { id: "dist_14", name: "Villupuram", code: "VPM" },
          { id: "dist_15", name: "Nagapattinam", code: "NGP" },
        ]
        setDistricts(fallbackDistricts)
      }
      setDistrictsLoading(false)
    }
    fetchDistricts()
  }, [])

  const handleDistrictChange = (value: string) => {
    console.log("[v0] District selected:", value)
    setFormData({ ...formData, districtId: value })
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long")
      setIsLoading(false)
      return
    }

    if (!formData.districtId) {
      setError("Please select your district")
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`,
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            role: formData.role,
            district_id: formData.districtId,
          },
        },
      })

      if (error) {
        if (error.message === "Supabase not configured") {
          setError("Authentication service is not available. Please contact support.")
        } else {
          throw error
        }
      } else {
        router.push("/auth/signup-success")
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-800 mb-2">Tamil Nadu Resource Portal</h1>
          <p className="text-emerald-600">Join our community to access essential services</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-slate-800">Create Account</CardTitle>
            <CardDescription className="text-center">Fill in your details to get started</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Account Type</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: "citizen" | "authority") => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="citizen">Citizen</SelectItem>
                    <SelectItem value="authority">Government Authority</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="district">District *</Label>
                <Select
                  value={formData.districtId}
                  onValueChange={handleDistrictChange}
                  required
                  disabled={districtsLoading}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder={districtsLoading ? "Loading districts..." : "Select your district"} />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.length > 0 ? (
                      districts.map((district) => (
                        <SelectItem key={district.id} value={district.id}>
                          {district.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-districts" disabled>
                        No districts available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">
                  {districtsLoading
                    ? "Loading districts..."
                    : `${districts.length} districts available. Selection is required.`}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a strong password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="h-11"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{error}</div>
              )}

              <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-slate-600">Already have an account? </span>
              <Link href="/auth/login" className="text-emerald-600 hover:text-emerald-700 font-medium">
                Sign in here
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
