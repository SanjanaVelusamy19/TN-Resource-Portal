import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow, format } from "date-fns"
import { MapPin, User, Phone, Mail, Calendar, Tag } from "lucide-react"

interface RequestDetailsProps {
  request: {
    id: string
    title: string
    description: string
    status: string
    priority: string
    created_at: string
    location_address: string | null
    estimated_completion: string | null
    categories: { name: string; description: string } | null
    districts: { name: string } | null
    profiles: { full_name: string; phone: string | null; email: string } | null
  }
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

export function RequestDetails({ request }: RequestDetailsProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl">{request.title}</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={statusColors[request.status as keyof typeof statusColors]}>
                  {request.status.replace("_", " ")}
                </Badge>
                <Badge variant="outline" className={priorityColors[request.priority as keyof typeof priorityColors]}>
                  {request.priority}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Description</h4>
            <p className="text-gray-700 leading-relaxed">{request.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Category:</span>
              <span className="text-sm font-medium">{request.categories?.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">District:</span>
              <span className="text-sm font-medium">{request.districts?.name}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Submitted:</span>
              <span className="text-sm font-medium">
                {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
              </span>
            </div>

            {request.estimated_completion && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Est. Completion:</span>
                <span className="text-sm font-medium">
                  {format(new Date(request.estimated_completion), "MMM dd, yyyy")}
                </span>
              </div>
            )}
          </div>

          {request.location_address && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Location</h4>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                <span className="text-sm text-gray-700">{request.location_address}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Citizen Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Name:</span>
            <span className="text-sm font-medium">{request.profiles?.full_name}</span>
          </div>

          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Email:</span>
            <span className="text-sm font-medium">{request.profiles?.email}</span>
          </div>

          {request.profiles?.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Phone:</span>
              <span className="text-sm font-medium">{request.profiles.phone}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
