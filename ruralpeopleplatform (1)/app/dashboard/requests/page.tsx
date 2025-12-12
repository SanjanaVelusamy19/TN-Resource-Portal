import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Eye } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import {
  Droplets,
  Zap,
  Truck,
  Heart,
  BookOpen,
  Wheat,
  Trash2,
  Briefcase,
  Home,
  Utensils,
  Wifi,
  AlertTriangle,
} from "lucide-react"

const iconMap: Record<string, any> = {
  droplets: Droplets,
  zap: Zap,
  truck: Truck,
  heart: Heart,
  "book-open": BookOpen,
  wheat: Wheat,
  "trash-2": Trash2,
  briefcase: Briefcase,
  home: Home,
  utensils: Utensils,
  wifi: Wifi,
  "alert-triangle": AlertTriangle,
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
}

const priorityColors = {
  low: "bg-gray-100 text-gray-800",
  medium: "bg-orange-100 text-orange-800",
  high: "bg-red-100 text-red-800",
  urgent: "bg-red-200 text-red-900",
}

export default async function AllRequestsPage() {
  const supabase = await createClient()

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

  // Get all user's requests with category info
  const { data: requests } = await supabase
    .from("requests")
    .select(`
      *,
      categories(name, icon),
      districts(name)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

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
          <h1 className="text-3xl font-bold text-gray-900">All My Requests</h1>
          <p className="text-gray-600 mt-2">View and track all your submitted requests</p>
        </div>

        <div className="grid gap-6">
          {requests && requests.length > 0 ? (
            requests.map((request) => {
              const IconComponent = iconMap[request.categories?.icon || "alert-triangle"]

              return (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="p-3 bg-emerald-100 rounded-lg">
                          <IconComponent className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">{request.title}</h3>
                          <p className="text-gray-600 mb-3">{request.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{request.categories?.name}</span>
                            <span>•</span>
                            <span>{request.districts?.name}</span>
                            <span>•</span>
                            <span>{formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-3">
                        <div className="flex space-x-2">
                          <Badge className={statusColors[request.status as keyof typeof statusColors]}>
                            {request.status.replace("_", " ")}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={priorityColors[request.priority as keyof typeof priorityColors]}
                          >
                            {request.priority}
                          </Badge>
                        </div>
                        <Link href={`/dashboard/requests/${request.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-500 mb-4">No requests found</p>
                <Link href="/dashboard/requests/new">
                  <Button className="bg-emerald-600 hover:bg-emerald-700">Submit Your First Request</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
