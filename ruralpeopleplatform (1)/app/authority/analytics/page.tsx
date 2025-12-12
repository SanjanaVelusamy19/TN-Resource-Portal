import { AuthorityStats } from "@/components/authority/authority-stats"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AuthorityAnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Only allow authority users
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!profile || profile.role !== "authority") {
    redirect("/dashboard")
  }

  // Fetch all requests for stats
  const { data: allRequests } = await supabase.from("requests").select("*")
  const stats = {
    total: allRequests?.length || 0,
    pending: allRequests?.filter((r) => r.status === "pending").length || 0,
    inProgress: allRequests?.filter((r) => r.status === "in_progress").length || 0,
    completed: allRequests?.filter((r) => r.status === "completed").length || 0,
    urgent: allRequests?.filter((r) => r.priority === "urgent").length || 0,
  }

  return (
    <div className="max-w-4xl mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Analytics & Statistics</h1>
      <AuthorityStats initialStats={stats} />
    </div>
  )
}
