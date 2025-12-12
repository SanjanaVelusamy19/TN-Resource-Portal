import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, FileText, MapPin, MessageSquare } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Link href="/dashboard/requests/new" className="block">
          <Button className="w-full justify-start bg-emerald-600 hover:bg-emerald-700">
            <Plus className="mr-2 h-4 w-4" />
            Submit New Request
          </Button>
        </Link>

        <Link href="/dashboard/requests" className="block">
          <Button variant="outline" className="w-full justify-start bg-transparent">
            <FileText className="mr-2 h-4 w-4" />
            View All Requests
          </Button>
        </Link>

        <Link href="/dashboard/map" className="block">
          <Button variant="outline" className="w-full justify-start bg-transparent">
            <MapPin className="mr-2 h-4 w-4" />
            View Request Map
          </Button>
        </Link>

        <Link href="/dashboard/feedback" className="block">
          <Button variant="outline" className="w-full justify-start bg-transparent">
            <MessageSquare className="mr-2 h-4 w-4" />
            Provide Feedback
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
