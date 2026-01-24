export const ok = <T extends Record<string, any>>(payload: T) => {
  return { ok: true, ...payload }
}

export const fail = (payload: {
  message: string
  error?: string
  code?: string
  details?: unknown
  status?: number
  data?: unknown // Add data field
}) => {
  const { status, ...rest } = payload
  return { ok: false, ...rest, ...(status ? { status } : {}) }
}
