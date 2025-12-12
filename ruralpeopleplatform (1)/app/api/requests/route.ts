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

    // Get user profile to check role
    const { data: profile } = await supabase.from("profiles").select("role, district_id").eq("id", user.id).single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    let query = supabase.from("requests").select(`
        *,
        categories(name, icon, description),
        districts(name),
        profiles!requests_user_id_fkey(full_name, phone, email),
        profiles!requests_assigned_to_fkey(full_name)
      `)

    // Filter based on user role
    if (profile.role === "citizen") {
      query = query.eq("user_id", user.id)
    }
    // Authority users can now see all requests and use filters to separate them

    // Apply filters from query params
    const status = searchParams.get("status")
    const category = searchParams.get("category")
    const priority = searchParams.get("priority")
    const assignedTo = searchParams.get("assigned_to")

    if (status) query = query.eq("status", status)
    if (category) query = query.eq("category_id", category)
    if (priority) query = query.eq("priority", priority)
    if (assignedTo) query = query.eq("assigned_to", assignedTo)

    const { data: requests, error } = await query.order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("Error fetching requests:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const body = await request.json()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { error } = await supabase.from("requests").insert({
      ...body,
      user_id: user.id,
      status: "pending",
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error("Error creating request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
