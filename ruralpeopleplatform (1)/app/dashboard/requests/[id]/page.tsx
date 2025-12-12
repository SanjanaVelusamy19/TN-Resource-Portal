import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MapPin, Calendar, User } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  // Get request details
  const { data: request } = await supabase
    .from("requests")
    .select(`
      *,
      categories(name, icon),
      districts(name),
      profiles!requests_user_id_fkey(full_name)
    `)
    .eq("id", id)
    .eq("user_id", user.id) // Ensure user can only view their own requests
    .single()

  if (!request) {
    redirect("/dashboard/requests")
  }

  // Get request updates/comments (only non-internal ones for citizens)
  const { data: updates } = await supabase
    .from("request_updates")
    .select(`
      *,
      profiles(full_name, role)
    `)
    .eq("request_id", id)
    .eq("is_internal", false)
    .order("created_at", { ascending: true })

  const IconComponent = iconMap[request.categories?.icon || "alert-triangle"]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard/requests" className="inline-flex items-center text-emerald-600 hover:text-emerald-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Requests
          </Link>
        </div>

        <div className="space-y-6">
          {/* Request Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-emerald-100 rounded-lg">
                  <IconComponent className="w-8 h-8 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">{request.title}</h1>
                      <div className="flex space-x-2 mb-4">
                        <Badge className={statusColors[request.status as keyof typeof statusColors]}>
                          {request.status.replace("_", " ")}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={priorityColors[request.priority as keyof typeof priorityColors]}
                        >
                          {request.priority} priority
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2" />
                      {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      {request.districts?.name}
                    </div>
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      {request.categories?.name}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{request.description}</p>
              {request.location_address && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-1">Location</h4>
                  <p className="text-gray-600">{request.location_address}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Updates & Comments */}
          <Card>
            <CardHeader>
              <CardTitle>Updates & Comments</CardTitle>
            </CardHeader>
            <CardContent>
              {updates && updates.length > 0 ? (
                <div className="space-y-4">
                  {updates.map((update) => (
                    <div key={update.id} className="flex gap-3 p-4 bg-gray-50 rounded-lg">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {update.profiles?.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{update.profiles?.full_name}</span>
                          <Badge variant="outline" className="text-xs">
                            {update.profiles?.role}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{update.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No updates yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
