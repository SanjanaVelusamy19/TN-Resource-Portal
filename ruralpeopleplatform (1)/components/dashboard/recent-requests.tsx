"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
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
import { useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"

interface Request {
  id: string
  title: string
  description: string
  status: "pending" | "in_progress" | "completed" | "rejected"
  priority: "low" | "medium" | "high" | "urgent"
  created_at: string
  categories: { name: string; icon: string } | null
  districts: { name: string } | null
}

interface RecentRequestsProps {
  requests: Request[]
}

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

export function RecentRequests({ requests: initialRequests }: RecentRequestsProps) {
  const router = useRouter()
  const [requests, setRequests] = useState<Request[]>(initialRequests)
  const supabase = useMemo(() => createClient(), [])

  // Helper to fetch latest requests for this citizen
  const fetchLatestRequests = async () => {
    const { data: freshRequests, error } = await supabase
      .from("requests")
      .select(`
        *,
        categories(name, icon),
        districts(name)
      `)
      .order("created_at", { ascending: false })
      .limit(10)
    if (!error && freshRequests) {
      setRequests(freshRequests)
    } else {
      setRequests(initialRequests)
    }
  }

  // Fetch latest requests on mount
  useEffect(() => {
    fetchLatestRequests()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Also update requests if initialRequests prop changes (SSR fallback)
  useEffect(() => {
    setRequests(initialRequests)
  }, [initialRequests])

  // Real-time subscription for citizen requests
  useEffect(() => {
    const channel = supabase
      .channel("citizen-requests-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "requests",
        },
        async (_payload: any) => {
          // On any change, fetch the latest requests
          await fetchLatestRequests();
        },
      )
      .subscribe((_status: any) => {})

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const handleSubmitFirstRequest = () => {
    console.log("[v0] Submit Your First Request button clicked")
    console.log("[v0] Attempting to navigate to /dashboard/requests/new")
    router.push("/dashboard/requests/new")
    console.log("[v0] Navigation command executed")
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Requests</CardTitle>
        <Link href="/dashboard/requests">
          <Button variant="outline" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No requests yet</p>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmitFirstRequest}>
              Submit Your First Request
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => {
              const IconComponent = iconMap[request.categories?.icon || "alert-triangle"] || AlertTriangle

              return (
                <div key={request.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <IconComponent className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{request.title}</h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{request.description}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className="text-xs text-gray-500">
                            {request.categories?.name} • {request.districts?.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <Badge className={statusColors[request.status]}>{request.status.replace("_", " ")}</Badge>
                      <Badge variant="outline" className={priorityColors[request.priority]}>
                        {request.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
