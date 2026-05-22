export const DEFAULT_AUTH_REDIRECT = "/dashboard"

export function getSafeRedirectPath(
  value: FormDataEntryValue | string | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT
) {
  if (typeof value !== "string") {
    return fallback
  }

  const path = value.trim()

  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return fallback
  }

  try {
    const url = new URL(path, "http://mina-hospitals.local")

    if (url.origin !== "http://mina-hospitals.local") {
      return fallback
    }

    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
