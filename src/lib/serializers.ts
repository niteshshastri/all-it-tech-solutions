export function toNumber(value: unknown): number {
  if (typeof value === 'number') {
    return value
  }

  if (typeof value === 'string') {
    return Number(value)
  }

  return Number.NaN
}

export function toInt(value: unknown): number {
  const parsed = parseInt(String(value), 10)
  return Number.isNaN(parsed) ? Number.NaN : parsed
}
