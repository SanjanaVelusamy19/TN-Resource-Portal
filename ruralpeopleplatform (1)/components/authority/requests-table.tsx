"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDistanceToNow } from "date-fns"
import { MoreHorizontal, Eye, UserCheck, MessageSquare, RefreshCw } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState, useEffect, useMemo } from "react"

interface Request {
  id: string
  title: string
  description: string
  status: "pending" | "in_progress" | "completed" | "rejected"
  priority: "low" | "medium" | "high" | "urgent"
  created_at: string
  location_address: string | null
  categories: { name: string } | null
  districts: { name: string } | null
  user_profile: { full_name: string; phone: string | null } | null
  assigned_profile: { full_name: string } | null
  assigned_to: string | null
}

interface RequestsTableProps {
  requests: Request[]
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

export function RequestsTable({ requests: initialRequests }: RequestsTableProps) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [requests, setRequests] = useState<Request[]>(initialRequests)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<string>("");

  useEffect(() => {
    setLastRefresh(new Date().toLocaleTimeString());
  }, [isRefreshing]);

  // Helper to fetch latest requests from Supabase
  const fetchLatestRequests = async () => {
    const { data: freshRequests, error } = await supabase
      .from("requests")
      .select(`
        *,
        categories(name, icon),
        districts(name),
        user_profile:profiles!requests_user_id_fkey(full_name, phone),
        assigned_profile:profiles!requests_assigned_to_fkey(full_name)
      `)
      .order("created_at", { ascending: false })
      .limit(50)
    console.log("Authority client fetch:", { freshRequests, error });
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

  useEffect(() => {
    console.log("[v0] Setting up real-time subscription for requests")

    const channel = supabase
      .channel("requests-changes")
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
      .subscribe((_status: any) => {
        // Optionally handle status
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    setIsUpdating(true)
    console.log("[v0] Updating request status:", requestId, newStatus)
    const { data: { user } } = await supabase.auth.getUser();
    // If user is not present, show error (authority must be logged in)
    if (!user) {
      alert("You must be logged in as an authority to update requests.");
      setIsUpdating(false);
      return;
    }
    const { error } = await supabase
      .from("requests")
      .update({
        status: newStatus,
        ...(newStatus === "in_progress" && user ? { assigned_to: user.id } : {}),
      })
      .eq("id", requestId);
    if (error) {
      alert("Error updating request: " + error.message + "\nCheck your Supabase RLS policy and API keys.");
      console.log("[v0] Error updating request:", error.message);
    }
    setIsUpdating(false);
  }

  const handleAssignToSelf = async (requestId: string) => {
    setIsUpdating(true)
    console.log("[v0] Assigning request to self:", requestId)

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setIsUpdating(false)
      return
    }

    const { error } = await supabase
      .from("requests")
      .update({
        assigned_to: user.id,
        status: "in_progress",
      })
      .eq("id", requestId)

    if (error) {
      console.log("[v0] Error assigning request:", error.message)
    } else {
      console.log("[v0] Request assigned successfully")
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: "in_progress", assigned_to: user.id } : req)),
      )
      router.refresh()
    }
    setIsUpdating(false)
  }

  const handleManualRefresh = async () => {
    setIsRefreshing(true)
    console.log("[v0] Manual refresh triggered")

    try {
      const { data: freshRequests, error } = await supabase
        .from("requests")
        .select(`
          *,
          categories(name, icon),
          districts(name),
          user_profile:profiles!requests_user_id_fkey(full_name, phone),
          assigned_profile:profiles!requests_assigned_to_fkey(full_name)
        `)
        .order("created_at", { ascending: false })
        .limit(50)

      if (error) {
        console.log("[v0] Error in manual refresh:", error.message)
      } else {
        console.log("[v0] Manual refresh found requests:", freshRequests?.length || 0)
        if (freshRequests) {
          setRequests(freshRequests)
        }
      }
    } catch (error) {
      console.log("[v0] Manual refresh error:", error)
    } finally {
      setIsRefreshing(false)
      router.refresh()
    }
  }

  if (requests.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">No requests found matching your criteria.</p>
        <p className="text-sm text-gray-400 mt-2">
          New requests will appear here automatically when submitted by citizens.
        </p>
        <div className="mt-4">
          <Button
            variant="outline"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="text-sm bg-transparent"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Refreshing..." : "Refresh Requests"}
          </Button>
        </div>
        <div className="mt-4 text-xs text-gray-400 space-y-1">
          <p>Debug: Initial requests count: {initialRequests?.length || 0}</p>
          <p>Current requests count: {requests.length}</p>
          <p>Real-time subscription: Active</p>
          <p>Last refresh: {lastRefresh}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      {isUpdating && (
        <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
          Updating request...
        </div>
      )}

      <div className="flex justify-between items-center mb-4 px-4">
        <p className="text-sm text-gray-600">
          Showing {requests.length} request{requests.length !== 1 ? "s" : ""}
        </p>
        <Button variant="outline" size="sm" onClick={handleManualRefresh} disabled={isRefreshing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Request</TableHead>
            <TableHead>Citizen</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>District</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-gray-900 line-clamp-1">{request.title}</p>
                  <p className="text-sm text-gray-500 line-clamp-2">{request.description}</p>
                  {request.location_address && <p className="text-xs text-gray-400 mt-1">{request.location_address}</p>}
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{request.user_profile?.full_name}</p>
                  {request.user_profile?.phone && <p className="text-sm text-gray-500">{request.user_profile.phone}</p>}
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">{request.categories?.name}</span>
              </TableCell>
              <TableCell>
                <span className="text-sm">{request.districts?.name}</span>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={priorityColors[request.priority]}>
                  {request.priority}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[request.status]}>{request.status.replace("_", " ")}</Badge>
              </TableCell>
              <TableCell>
                <span className="text-sm text-gray-500">
                  {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-2">
                  <Link href={`/authority/requests/${request.id}`}>
                    <Button variant="outline" size="sm" className="w-full mb-1">
                      <Eye className="mr-2 h-4 w-4" /> View Details
                    </Button>
                  </Link>
                  {request.status === "pending" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      disabled={isUpdating}
                      onClick={() => handleStatusUpdate(request.id, "in_progress")}
                    >
                      Mark In Progress
                    </Button>
                  )}
                  {request.status === "in_progress" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      disabled={isUpdating}
                      onClick={() => handleStatusUpdate(request.id, "completed")}
                    >
                      Mark Completed
                    </Button>
                  )}
                  <Link href={`/authority/requests/${request.id}#comments`}>
                    <Button variant="ghost" size="sm" className="w-full mt-1">
                      <MessageSquare className="mr-2 h-4 w-4" /> Add Comment
                    </Button>
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
