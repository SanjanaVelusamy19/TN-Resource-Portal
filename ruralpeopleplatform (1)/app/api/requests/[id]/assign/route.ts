import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerClient()
    const { id } = await params
    const { assigned_to, comment } = await request.json()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user has permission to assign requests
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (!profile || profile.role !== "authority") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Update request assignment
    const { error: updateError } = await supabase
      .from("requests")
      .update({
        assigned_to,
        status: assigned_to ? "in_progress" : "pending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Add assignment comment
    const { error: commentError } = await supabase.from("request_updates").insert({
      request_id: id,
      user_id: user.id,
      comment: comment || (assigned_to ? "Request assigned" : "Request unassigned"),
      update_type: "assignment_change",
    })

    if (commentError) {
      console.error("Error adding assignment comment:", commentError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error assigning request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
