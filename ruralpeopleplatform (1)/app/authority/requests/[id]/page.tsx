import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { RequestDetails } from "@/components/authority/request-details"
import { RequestComments } from "@/components/authority/request-comments"
import { RequestActions } from "@/components/authority/request-actions"
import { AIRecommendations } from "@/components/authority/ai-recommendations"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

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

  // Check if user is authority
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!profile || profile.role !== "authority") {
    redirect("/dashboard")
  }

  // Get request details
  const { data: request } = await supabase
    .from("requests")
    .select(`
      *,
      categories(name, icon, description),
      districts(name),
      profiles!requests_user_id_fkey(full_name, phone, email),
      profiles!requests_assigned_to_fkey(full_name)
    `)
    .eq("id", id)
    .single()

  if (!request) {
    notFound()
  }

  // Get request comments/updates
  const { data: comments } = await supabase
    .from("request_updates")
    .select(`
      *,
      profiles(full_name, role)
    `)
    .eq("request_id", id)
    .order("created_at", { ascending: true })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/authority" className="inline-flex items-center text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <RequestDetails request={request} />
            <AIRecommendations
              requestData={{
                id: request.id,
                category: request.categories?.name || request.category,
                description: request.description,
                location: request.location,
                district: request.districts?.name || request.district,
                status: request.status,
                priority: request.priority,
              }}
            />
            <RequestComments comments={comments || []} requestId={id} />
          </div>

          <div>
            <RequestActions request={request} />
          </div>
        </div>
      </div>
    </div>
  )
}
