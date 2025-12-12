import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { MapPin, Clock, AlertCircle, CheckCircle, AlertTriangle } from "lucide-react"

interface MapStatsProps {
  stats: {
    total: number
    pending: number
    inProgress: number
    completed: number
    urgent: number
  }
}

export function MapStats({ stats }: MapStatsProps) {
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
  const urgentRate = stats.total > 0 ? Math.round((stats.urgent / stats.total) * 100) : 0
  const inProgressRate = stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0

  return (
    <div className="space-y-4">
      {/* Progress Overview Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-emerald-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900">Request Progress Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-green-700">Completion Rate</span>
                <span className="text-sm font-bold text-green-800">{completionRate}%</span>
              </div>
              <Progress value={completionRate} className="h-2 bg-green-100" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-blue-700">In Progress</span>
                <span className="text-sm font-bold text-blue-800">{inProgressRate}%</span>
              </div>
              <Progress value={inProgressRate} className="h-2 bg-blue-100" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-red-700">Urgent Priority</span>
                <span className="text-sm font-bold text-red-800">{urgentRate}%</span>
              </div>
              <Progress value={urgentRate} className="h-2 bg-red-100" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-l-4 border-l-gray-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total on Map</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">With location data</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
            {stats.total > 0 && (
              <div className="mt-1">
                <Progress value={(stats.pending / stats.total) * 100} className="h-1 bg-yellow-100" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
            <p className="text-xs text-muted-foreground">Being resolved</p>
            {stats.total > 0 && (
              <div className="mt-1">
                <Progress value={(stats.inProgress / stats.total) * 100} className="h-1 bg-blue-100" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">Resolved</p>
            {stats.total > 0 && (
              <div className="mt-1">
                <Progress value={(stats.completed / stats.total) * 100} className="h-1 bg-green-100" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.urgent}</div>
            <p className="text-xs text-muted-foreground">High priority</p>
            {stats.total > 0 && (
              <div className="mt-1">
                <Progress value={(stats.urgent / stats.total) * 100} className="h-1 bg-red-100" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
