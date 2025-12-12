import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerClient()
    const { id } = await params
    const { status, comment } = await request.json()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user has permission to update status
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (!profile || profile.role !== "authority") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Update request status
    const { error: updateError } = await supabase
      .from("requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Add status update comment if provided
    if (comment) {
      const { error: commentError } = await supabase.from("request_updates").insert({
        request_id: id,
        user_id: user.id,
        comment,
        update_type: "status_change",
        new_status: status,
      })

      if (commentError) {
        console.error("Error adding comment:", commentError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating request status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
