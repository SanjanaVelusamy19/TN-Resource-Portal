"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { UserCheck, Clock, CheckCircle, X } from "lucide-react"

interface RequestActionsProps {
  request: {
    id: string
    status: string
    priority: string
    assigned_to: string | null
    estimated_completion: string | null
  }
}

export function RequestActions({ request }: RequestActionsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [estimatedCompletion, setEstimatedCompletion] = useState(
    request.estimated_completion ? request.estimated_completion.split("T")[0] : "",
  )
  const router = useRouter()
  const supabase = createClient()

  const handleStatusUpdate = async (newStatus: string) => {
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const updates: any = { status: newStatus }

      if (newStatus === "in_progress" && !request.assigned_to) {
        updates.assigned_to = user.id
      }

      const { error } = await supabase.from("requests").update(updates).eq("id", request.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error updating status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAssignToSelf = async () => {
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const { error } = await supabase
        .from("requests")
        .update({
          assigned_to: user.id,
          status: "in_progress",
        })
        .eq("id", request.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error assigning request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateEstimation = async () => {
    if (!estimatedCompletion) return

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("requests")
        .update({
          estimated_completion: estimatedCompletion,
        })
        .eq("id", request.id)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error updating estimation:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Actions */}
        <div className="space-y-2">
          <Label>Update Status</Label>
          <div className="space-y-2">
            {request.status === "pending" && (
              <>
                <Button
                  onClick={handleAssignToSelf}
                  disabled={isLoading}
                  className="w-full justify-start bg-transparent"
                  variant="outline"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Assign to Me & Start
                </Button>
                <Button
                  onClick={() => handleStatusUpdate("in_progress")}
                  disabled={isLoading}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Clock className="mr-2 h-4 w-4" />
                  Mark In Progress
                </Button>
              </>
            )}

            {request.status === "in_progress" && (
              <Button
                onClick={() => handleStatusUpdate("completed")}
                disabled={isLoading}
                className="w-full justify-start bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark Completed
              </Button>
            )}

            {(request.status === "pending" || request.status === "in_progress") && (
              <Button
                onClick={() => handleStatusUpdate("rejected")}
                disabled={isLoading}
                className="w-full justify-start"
                variant="destructive"
              >
                <X className="mr-2 h-4 w-4" />
                Reject Request
              </Button>
            )}
          </div>
        </div>

        {/* Estimated Completion */}
        <div className="space-y-2">
          <Label htmlFor="estimated-completion">Estimated Completion</Label>
          <div className="flex gap-2">
            <Input
              id="estimated-completion"
              type="date"
              value={estimatedCompletion}
              onChange={(e) => setEstimatedCompletion(e.target.value)}
            />
            <Button onClick={handleUpdateEstimation} disabled={isLoading || !estimatedCompletion} size="sm">
              Update
            </Button>
          </div>
        </div>

        {/* Priority Update */}
        <div className="space-y-2">
          <Label>Priority Level</Label>
          <Select
            value={request.priority}
            onValueChange={(value) => {
              supabase
                .from("requests")
                .update({ priority: value })
                .eq("id", request.id)
                .then(() => router.refresh())
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}
