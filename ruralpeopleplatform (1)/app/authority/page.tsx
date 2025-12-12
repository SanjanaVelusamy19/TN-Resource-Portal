import { redirect } from "next/navigation"
import { createClient, createServiceRoleClient } from "@/lib/supabase/server"
import { AuthorityHeader } from "@/components/authority/authority-header"
import { AuthorityStats } from "@/components/authority/authority-stats"
import { RequestFilters } from "@/components/authority/request-filters"
import { RequestsTable } from "@/components/authority/requests-table"
import { SmartInsightsPanel } from "@/components/authority/smart-insights-panel"

interface SearchParams {
  status?: string
  category?: string
  priority?: string
  district?: string
  search?: string
}

export default async function AuthorityDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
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

  // Get user profile and check if they're an authority
  const { data: profile } = await supabase.from("profiles").select("*, districts(name)").eq("id", user.id).single()

  if (!profile || profile.role !== "authority") {
    redirect("/dashboard")
  }

  console.log("[v0] Authority profile:", profile)
  console.log("[v0] Building query with filters:", params)

  const adminSupabase = await createServiceRoleClient()

  // Build query for requests using admin client
  let query = adminSupabase
    .from("requests")
    .select(`
      *,
      categories(name, icon),
      districts(name),
      user_profile:profiles!requests_user_id_fkey(full_name, phone),
      assigned_profile:profiles!requests_assigned_to_fkey(full_name)
    `)
    .order("created_at", { ascending: false })

  // Apply filters from search params
  if (params.status) {
    query = query.eq("status", params.status)
    console.log("[v0] Filtering by status:", params.status)
  }
  if (params.category) {
    query = query.eq("category_id", params.category)
    console.log("[v0] Filtering by category:", params.category)
  }
  if (params.priority) {
    query = query.eq("priority", params.priority)
    console.log("[v0] Filtering by priority:", params.priority)
  }
  if (params.district) {
    query = query.eq("district_id", params.district)
    console.log("[v0] Filtering by district:", params.district)
  }
  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%`)
    console.log("[v0] Filtering by search:", params.search)
  }

  console.log("[v0] Fetching all requests using service role (bypassing RLS)")
  const { data: requests, error: requestsError } = await query.limit(50)

  if (requestsError) {
    console.log("[v0] Error fetching requests:", requestsError.message)
    console.log("[v0] Full error:", requestsError)
  } else {
    console.log("[v0] Found requests:", requests?.length || 0)
    if (requests && requests.length > 0) {
      console.log("[v0] Sample request:", requests[0])
      console.log(
        "[v0] All request IDs:",
        requests.map((r) => r.id),
      )
    }
  }

  const statsQuery = adminSupabase.from("requests").select("status, priority, district_id")
  const { data: allRequests, error: statsError } = await statsQuery

  if (statsError) {
    console.log("[v0] Error fetching stats:", statsError.message)
  } else {
    console.log("[v0] Stats query found requests:", allRequests?.length || 0)
  }

  const stats = {
    total: allRequests?.length || 0,
    pending: allRequests?.filter((r) => r.status === "pending").length || 0,
    inProgress: allRequests?.filter((r) => r.status === "in_progress").length || 0,
    completed: allRequests?.filter((r) => r.status === "completed").length || 0,
    urgent: allRequests?.filter((r) => r.priority === "urgent").length || 0,
  }

  // Get filter options - Show all districts for filtering
  const { data: categories } = await supabase.from("categories").select("id, name").order("name")
  const { data: districts } = await supabase.from("districts").select("id, name").order("name")

  // Authority dashboard: Setting up real-time data fetching
  console.log("[v0] Authority dashboard: Setting up real-time data fetching")

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthorityHeader user={profile} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Authority Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage and respond to citizen requests across Tamil Nadu</p>
        </div>

        <div className="space-y-6">
          <AuthorityStats initialStats={stats} />

          <SmartInsightsPanel requestsData={requests || []} />

          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Request Management</h2>
              <p className="text-sm text-gray-500 mt-1">Updates automatically when citizens submit new requests</p>
            </div>

            <RequestFilters categories={categories || []} districts={districts || []} />

            <RequestsTable requests={requests || []} />
          </div>
        </div>
      </main>
    </div>
  )
}
