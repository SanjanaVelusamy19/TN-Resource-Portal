import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const { searchParams } = new URL(request.url)

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile to check role and district
    const { data: profile } = await supabase.from("profiles").select("role, district_id").eq("id", user.id).single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    let baseQuery = supabase.from("requests")

    // Filter based on user role
    if (profile.role === "citizen") {
      baseQuery = baseQuery.select("*").eq("user_id", user.id)
    } else {
      baseQuery = baseQuery.select("*")
    }

    // Get total counts by status
    const { data: statusStats } = await baseQuery

    if (!statusStats) {
      return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
    }

    // Calculate statistics
    const stats = {
      total: statusStats.length,
      pending: statusStats.filter((r) => r.status === "pending").length,
      in_progress: statusStats.filter((r) => r.status === "in_progress").length,
      resolved: statusStats.filter((r) => r.status === "resolved").length,
      rejected: statusStats.filter((r) => r.status === "rejected").length,
      by_priority: {
        low: statusStats.filter((r) => r.priority === "low").length,
        medium: statusStats.filter((r) => r.priority === "medium").length,
        high: statusStats.filter((r) => r.priority === "high").length,
        urgent: statusStats.filter((r) => r.priority === "urgent").length,
      },
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
