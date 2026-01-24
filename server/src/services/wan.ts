import axios from 'axios'

export type WanCreateTaskInput = {
  model?: string
  prompt: string
  img_url: string
  negative_prompt?: string
  audio_url?: string
  resolution?: '720P' | '1080P' | '4K'
  duration?: number
  prompt_extend?: boolean
  shot_type?: 'single' | 'multi'
  watermark?: boolean
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const shouldRetry = (error: any) => {
  const status = error?.response?.status
  if (status && [408, 425, 429, 500, 502, 503, 504].includes(status)) return true
  const code = error?.code ? String(error.code) : ''
  if (code && ['ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND', 'ECONNREFUSED'].includes(code)) return true
  return false
}

const withRetry = async <T>(fn: () => Promise<T>, opts: { retries: number; minDelayMs: number }) => {
  let attempt = 0
  while (true) {
    try {
      return await fn()
    } catch (e: any) {
      attempt += 1
      if (attempt > opts.retries || !shouldRetry(e)) throw e
      const backoff = opts.minDelayMs * Math.pow(2, attempt - 1)
      const jitter = Math.floor(Math.random() * Math.min(250, backoff))
      await sleep(backoff + jitter)
    }
  }
}

const normalizeDuration = (model: string, duration: unknown) => {
  const n = typeof duration === 'number' ? duration : Number(duration)
  if (model === 'wan2.6-i2v') return [5, 10, 15].includes(n) ? n : 5
  if (model === 'wan2.6-i2v-flash') return Number.isFinite(n) ? Math.min(15, Math.max(2, Math.trunc(n))) : 5
  return 5
}

export const createWanI2VTask = async (params: {
  input: WanCreateTaskInput
  apiKey: string
  baseUrl: string
}) => {
  const { input, apiKey, baseUrl } = params
  const model = input.model || 'wan2.6-i2v-flash'
  const duration = normalizeDuration(model, input.duration)
  const resolution = input.resolution === '1080P' ? '1080P' : '720P'
  const shotType = input.shot_type === 'multi' ? 'multi' : 'single'

  const url = `${baseUrl}/services/aigc/video-generation/video-synthesis`
  const payload: any = {
    model,
    input: {
      prompt: input.prompt,
      img_url: input.img_url,
      ...(input.negative_prompt ? { negative_prompt: input.negative_prompt } : {}),
      ...(input.audio_url ? { audio_url: input.audio_url } : {}),
    },
    parameters: {
      resolution,
      duration,
      prompt_extend: input.prompt_extend ?? true,
      shot_type: shotType,
      watermark: input.watermark ?? false,
    },
  }

  const response = await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'X-DashScope-Async': 'enable',
      'Content-Type': 'application/json',
    },
    timeout: 60_000,
  })

  return { status: response.status, data: response.data }
}

export const getWanTask = async (params: { taskId: string; apiKey: string; baseUrl: string }) => {
  const url = `${params.baseUrl}/tasks/${encodeURIComponent(params.taskId)}`
  const response = await withRetry(
    () =>
      axios.get(url, {
        headers: { Authorization: `Bearer ${params.apiKey}` },
        timeout: 60_000,
      }),
    { retries: 2, minDelayMs: 500 }
  )
  return { status: response.status, data: response.data }
}
