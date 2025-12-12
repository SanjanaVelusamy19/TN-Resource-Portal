import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapFilters } from "@/components/map/map-filters"
import { MapLegend } from "@/components/map/map-legend"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import dynamic from "next/dynamic"

// Dynamically import the map to avoid SSR issues
const LeafletMap = dynamic(() => import("@/components/map/leaflet-map").then((mod) => ({ default: mod.LeafletMap })), {
  ssr: false,
  loading: () => <div className="h-[500px] bg-gray-100 rounded-lg animate-pulse" />,
})

interface SearchParams {
  status?: string
  category?: string
  priority?: string
  district?: string
}

export default async function UserMapPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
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

  // Build query for requests with location data
  let query = supabase
    .from("requests")
    .select(`
      *,
      categories(name, icon),
      districts(name),
      profiles!requests_user_id_fkey(full_name)
    `)
    .not("location_lat", "is", null)
    .not("location_lng", "is", null)

  // For citizens, only show their own requests
  if (profile.role === "citizen") {
    query = query.eq("user_id", user.id)
  }

  // Apply filters
  if (params.status) {
    query = query.eq("status", params.status)
  }
  if (params.category) {
    query = query.eq("category_id", params.category)
  }
  if (params.priority) {
    query = query.eq("priority", params.priority)
  }
  if (params.district) {
    query = query.eq("district_id", params.district)
  }

  const { data: requests } = await query

  // Get filter options
  const { data: categories } = await supabase.from("categories").select("id, name").order("name")
  const { data: districts } = await supabase.from("districts").select("id, name").order("name")

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-emerald-600 hover:text-emerald-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Request Map</h1>
          <p className="text-gray-600 mt-2">
            {profile.role === "citizen"
              ? "View your requests on the map"
              : "Interactive map showing all resource requests across Tamil Nadu"}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Interactive Map</CardTitle>
              </CardHeader>
              <CardContent>
                <LeafletMap requests={requests || []} height="600px" />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <MapFilters categories={categories || []} districts={districts || []} />
            <MapLegend />
          </div>
        </div>
      </div>
    </div>
  )
}
