import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { RequestStats } from "@/components/dashboard/request-stats"
import { RecentRequests } from "@/components/dashboard/recent-requests"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { CitizenAIAssistant } from "@/components/dashboard/citizen-ai-assistant"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle } from "lucide-react"

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*, districts(name)").eq("id", user.id).single()

  if (!profile) {
    redirect("/auth/login")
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
    }
  }

  // Get user's requests with category info
  const { data: requests } = await supabase
    .from("requests")
    .select(`
      *,
      categories(name, icon),
      districts(name)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get request statistics
  const { data: stats } = await supabase.from("requests").select("status").eq("user_id", user.id)

  const requestStats = {
    total: stats?.length || 0,
    pending: stats?.filter((r) => r.status === "pending").length || 0,
    inProgress: stats?.filter((r) => r.status === "in_progress").length || 0,
    completed: stats?.filter((r) => r.status === "completed").length || 0,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader user={profile} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {profile.full_name}</h1>
          <p className="text-gray-600 mt-2">Track your requests and submit new ones from your dashboard</p>
          <p className="text-sm text-emerald-600 mt-1">Status updates from authorities appear automatically</p>
        </div>

        {params.success === "request-submitted" && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Your request has been submitted successfully! Authorities will review it and provide updates soon.
            </AlertDescription>
          </Alert>
        )}

        {params.success === "feedback-submitted" && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Thank you for your feedback! We appreciate your input to help improve our services.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <RequestStats stats={requestStats} />
            <RecentRequests requests={requests || []} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <QuickActions />
            <CitizenAIAssistant userProfile={profile} />
          </div>
        </div>
      </main>
    </div>
  )
}
