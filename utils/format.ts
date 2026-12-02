export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`

  const units = ["KB", "MB", "GB"]
  let value = bytes / 1024
  let unit = 0

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }

  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unit]}`
}

/** 482915 → "482 915" */
export function formatPin(code: string) {
  return `${code.slice(0, 3)} ${code.slice(3)}`
}

/** Time left until a date, as "9:42" under an hour, else "3 h 12 min" */
export function formatTimeLeft(ms: number) {
  if (ms <= 0) return "0:00"

  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours} h ${minutes} min`

  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

export function pluralize(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}
