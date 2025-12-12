import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function MapLegend() {
  const legendItems = [
    { status: "pending", color: "#f59e0b", label: "Pending" },
    { status: "in_progress", color: "#3b82f6", label: "In Progress" },
    { status: "completed", color: "#10b981", label: "Completed" },
    { status: "rejected", color: "#ef4444", label: "Rejected" },
  ]

  const priorityItems = [
    { priority: "low", size: "12px", label: "Low Priority" },
    { priority: "medium", size: "16px", label: "Medium Priority" },
    { priority: "high", size: "20px", label: "High Priority" },
    { priority: "urgent", size: "24px", label: "Urgent Priority" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Map Legend</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Status</h4>
          <div className="space-y-2">
            {legendItems.map((item) => (
              <div key={item.status} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Priority (Size)</h4>
          <div className="space-y-2">
            {priorityItems.map((item) => (
              <div key={item.priority} className="flex items-center gap-2">
                <div
                  className="rounded-full border-2 border-white shadow-sm bg-gray-400"
                  style={{ width: item.size, height: item.size }}
                />
                <span className="text-sm text-gray-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-xs text-gray-500">
            Click on markers to view request details. Larger markers indicate higher priority.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
