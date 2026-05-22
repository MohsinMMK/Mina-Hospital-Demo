export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) return false
  if (url === "your_supabase_url" || key === "your_supabase_anon_key") {
    return false
  }

  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
