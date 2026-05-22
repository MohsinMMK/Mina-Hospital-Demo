import { createClient } from "@supabase/supabase-js"

import { fallbackDoctors, type PublicDoctor, type PublicDoctorsResult } from "@/lib/data/doctors"

type DepartmentRelation = { name?: unknown } | { name?: unknown }[] | null

type SupabaseDoctorRow = {
  id?: unknown
  name?: unknown
  slug?: unknown
  qualification?: unknown
  experience_years?: unknown
  image_url?: unknown
  rating?: unknown
  is_active?: unknown
  departments?: DepartmentRelation
}

function hasSupabasePublicEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

function getDepartmentName(departments: DepartmentRelation) {
  const department = Array.isArray(departments) ? departments[0] : departments

  if (department && typeof department === "object" && "name" in department) {
    return String(department.name || "General Medicine")
  }

  return "General Medicine"
}

function mapSupabaseDoctor(row: SupabaseDoctorRow): PublicDoctor {
  return {
    id: String(row.id || row.slug || row.name || "doctor"),
    name: String(row.name || "Mina Hospital Doctor"),
    slug: String(row.slug || row.id || "doctor"),
    specialty: getDepartmentName(row.departments ?? null),
    qualification: String(row.qualification || "Specialist"),
    experience: Number(row.experience_years || 0),
    rating: Number(row.rating || 4.8),
    reviews: 0,
    image: String(row.image_url || ""),
    languages: [],
    available: Boolean(row.is_active ?? true),
  }
}

export async function getPublicDoctors(): Promise<PublicDoctorsResult> {
  if (!hasSupabasePublicEnv()) {
    return { doctors: fallbackDoctors, isFallback: true }
  }

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )
    const { data, error } = await supabase
      .from("doctors")
      .select("id, name, slug, qualification, experience_years, image_url, rating, is_active, departments(name)")
      .eq("is_active", true)
      .order("name", { ascending: true })

    if (error || !data?.length) {
      return { doctors: fallbackDoctors, isFallback: true }
    }

    return {
      doctors: data.map((row) => mapSupabaseDoctor(row as SupabaseDoctorRow)),
      isFallback: false,
    }
  } catch {
    return { doctors: fallbackDoctors, isFallback: true }
  }
}
