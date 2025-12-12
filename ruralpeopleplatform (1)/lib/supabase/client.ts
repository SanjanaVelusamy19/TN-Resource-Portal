import { createBrowserClient } from "@supabase/ssr"

const createMockClient = () => ({
  from: () => ({
    select: () => ({
      order: () => Promise.resolve({ data: null, error: null }),
    }),
  }),
  auth: {
    signUp: () => Promise.resolve({ data: null, error: new Error("Supabase not configured") }),
    signInWithPassword: () => Promise.resolve({ data: null, error: new Error("Supabase not configured") }),
    signOut: () => Promise.resolve({ error: null }),
    getUser: () => Promise.resolve({ data: { user: null }, error: null }),
  },
})

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log("[v0] Supabase not configured, using mock client")
    return createMockClient() as any
  }

  console.log("[v0] Creating Supabase client with URL:", supabaseUrl.substring(0, 20) + "...")

  try {
    const client = createBrowserClient(supabaseUrl, supabaseAnonKey)
    console.log("[v0] Supabase client created successfully")
    return client
  } catch (error) {
    console.error("[v0] Failed to create Supabase client:", error)
    throw error
  }
}
