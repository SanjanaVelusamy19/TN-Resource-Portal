"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      console.log("[v0] Starting login process...")
      console.log("[v0] Attempting login with email:", email)

      const supabase = createClient()
      console.log("[v0] Supabase client created, attempting sign in...")

      const { error: signInError, data: authData } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (signInError) {
        console.error("[v0] Sign in error:", signInError)
        console.error("[v0] Error code:", signInError.status)
        console.error("[v0] Error message:", signInError.message)

        if (signInError.message.includes("Invalid login credentials")) {
          throw new Error("Invalid email or password. Please check your credentials and try again.")
        } else if (signInError.message.includes("Email not confirmed")) {
          throw new Error("Please check your email and click the confirmation link before signing in.")
        } else if (signInError.message.includes("Too many requests")) {
          throw new Error("Too many login attempts. Please wait a few minutes and try again.")
        } else {
          throw new Error(`Authentication failed: ${signInError.message}`)
        }
      }

      console.log("[v0] Sign in successful, user data:", authData.user?.id)

      await new Promise((resolve) => setTimeout(resolve, 100))

      const { data: user } = await supabase.auth.getUser()
      if (!user.user) {
        throw new Error("Authentication successful but user data not available. Please try again.")
      }

      console.log("[v0] User authenticated, fetching profile for ID:", user.user.id)

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, full_name, email")
        .eq("id", user.user.id)
        .maybeSingle()

      if (profileError) {
        console.error("[v0] Profile fetch error:", profileError)
        console.error("[v0] Profile error details:", JSON.stringify(profileError, null, 2))
        throw new Error(`Profile fetch failed: ${profileError.message}`)
      }

      if (!profile) {
        console.log("[v0] No profile found, creating default profile...")
        const { data: newProfile, error: createError } = await supabase
          .from("profiles")
          .insert({
            id: user.user.id,
            email: user.user.email || "",
            full_name: user.user.user_metadata?.full_name || user.user.email?.split("@")[0] || "User",
            role: "citizen",
          })
          .select("role, full_name, email")
          .single()

        if (createError) {
          console.error("[v0] Profile creation error:", createError)
          throw new Error(`Profile creation failed: ${createError.message}`)
        }

        console.log("[v0] Profile created successfully, redirecting to citizen dashboard")
        router.push("/dashboard")
      } else {
        console.log("[v0] Profile found - Role:", profile.role, "Name:", profile.full_name)

        await new Promise((resolve) => setTimeout(resolve, 200))

        if (profile.role === "authority") {
          console.log("[v0] Redirecting to authority dashboard")
          router.push("/authority")
        } else {
          console.log("[v0] Redirecting to citizen dashboard")
          router.push("/dashboard")
        }
      }
    } catch (error: unknown) {
      console.error("[v0] Login error:", error)
      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch")) {
          setError("Connection error. Please check your internet connection and try again.")
        } else {
          setError(error.message)
        }
      } else {
        setError("An unexpected error occurred. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-800 mb-2">Tamil Nadu Resource Portal</h1>
          <p className="text-emerald-600">Connecting rural communities with essential services</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-slate-800">Sign In</CardTitle>
            <CardDescription className="text-center">Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{error}</div>
              )}
              <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-slate-600">Don't have an account? </span>
              <Link href="/auth/signup" className="text-emerald-600 hover:text-emerald-700 font-medium">
                Sign up here
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
