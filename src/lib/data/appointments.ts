export const PUBLIC_APPOINTMENT_TIME_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
] as const

export function isPublicAppointmentTimeSlot(value: string) {
  return PUBLIC_APPOINTMENT_TIME_SLOTS.includes(
    value as (typeof PUBLIC_APPOINTMENT_TIME_SLOTS)[number]
  )
}

export function parsePublicAppointmentDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function isPublicAppointmentDateAllowed(value: string, now = new Date()) {
  const date = parsePublicAppointmentDate(value)

  if (!date) return false

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  return date >= today && date.getDay() !== 0
}
