"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, CheckCircle, AlertCircle, FileText, AlertTriangle } from "lucide-react"

interface AuthorityStatsProps {
  initialStats: {
    total: number
    pending: number
    inProgress: number
    completed: number
    urgent: number
  }
}

export function AuthorityStats({ initialStats }: AuthorityStatsProps) {
  const [stats, setStats] = useState(initialStats)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true)
        setError(null)

        console.log("[v0] Authority Stats: Fetching updated stats...")

        const { data: allRequests, error: fetchError } = await supabase
          .from("requests")
          .select("status, priority, created_at")

        if (fetchError) {
          console.log("[v0] Authority Stats: Error fetching requests:", fetchError)
          setError(`Failed to fetch stats: ${fetchError.message}`)
          return
        }

        console.log("[v0] Authority Stats: Raw requests data:", allRequests?.length || 0)

        if (allRequests) {
          const newStats = {
            total: allRequests.length,
            pending: allRequests.filter((r) => r.status === "pending").length,
            inProgress: allRequests.filter((r) => r.status === "in_progress").length,
            completed: allRequests.filter((r) => r.status === "completed").length,
            urgent: allRequests.filter((r) => r.priority === "urgent").length,
          }

          console.log("[v0] Authority Stats: Calculated stats:", newStats)
          setStats(newStats)
        }
      } catch (err) {
        console.log("[v0] Authority Stats: Unexpected error:", err)
        setError("Unexpected error occurred")
      } finally {
        setIsLoading(false)
      }
    }

    console.log("[v0] Authority Stats: Setting up real-time subscription...")

    const subscription = supabase
      .channel("authority_stats_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "requests" }, (payload) => {
        console.log("[v0] Authority Stats: Real-time update received:", payload.eventType)
        fetchStats()
      })
      .subscribe((status) => {
        console.log("[v0] Authority Stats: Subscription status:", status)
      })

    fetchStats()

    return () => {
      console.log("[v0] Authority Stats: Cleaning up subscription")
      subscription.unsubscribe()
    }
  }, [supabase])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {error && (
        <div className="col-span-full bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{isLoading ? "..." : stats.total}</div>
          <p className="text-xs text-muted-foreground">All districts</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
          <Clock className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{isLoading ? "..." : stats.pending}</div>
          <p className="text-xs text-muted-foreground">Needs attention</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">In Progress</CardTitle>
          <AlertCircle className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{isLoading ? "..." : stats.inProgress}</div>
          <p className="text-xs text-muted-foreground">Being resolved</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{isLoading ? "..." : stats.completed}</div>
          <p className="text-xs text-muted-foreground">Successfully resolved</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Urgent</CardTitle>
          <AlertTriangle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{isLoading ? "..." : stats.urgent}</div>
          <p className="text-xs text-muted-foreground">High priority</p>
        </CardContent>
      </Card>
    </div>
  )
}
