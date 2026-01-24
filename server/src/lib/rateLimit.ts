import type { RequestHandler } from 'express'

export type RateLimitOptions = {
  windowMs: number
  max: number
  key?: (req: Parameters<RequestHandler>[0]) => string
  onLimit?: (params: { retryAfterSeconds: number }) => { status?: number; body: any }
}

export const createRateLimit = (options: RateLimitOptions): RequestHandler => {
  const windowMs = Math.max(1000, Math.trunc(options.windowMs))
  const max = Math.max(1, Math.trunc(options.max))

  const hits = new Map<string, { count: number; resetAt: number }>()

  const keyFn =
    options.key ||
    ((req: any) => {
      const apiKey = typeof req.headers?.['x-api-key'] === 'string' ? req.headers['x-api-key'] : ''
      return `${req.ip || 'unknown'}|${apiKey}`
    })

  const handler: RequestHandler = (req, res, next) => {
    const now = Date.now()
    const key = keyFn(req)
    const current = hits.get(key)

    if (!current || now >= current.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      next()
      return
    }

    current.count += 1
    if (current.count <= max) {
      next()
      return
    }

    const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000))
    const limited = options.onLimit?.({ retryAfterSeconds }) || {
      status: 429,
      body: { ok: false, message: '请求过于频繁，请稍后再试', error: 'RATE_LIMITED', code: 'RATE_LIMITED' },
    }

    res.setHeader('Retry-After', String(retryAfterSeconds))
    res.status(limited.status || 429).json(limited.body)
  }

  return handler
}

