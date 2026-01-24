import axios from 'axios'
import type { AxiosInstance } from 'axios'
import type { GoogleAuth } from 'google-auth-library'

export type VeoCreateTaskInput = {
  model?: string
  prompt: string
  img_url?: string
  end_img_url?: string
  negative_prompt?: string
  generate_audio?: boolean
  resolution?: '720P' | '1080P' | '4K'
  duration?: number
  seed?: number
}

const clampInt = (value: unknown, min: number, max: number) => {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return undefined
  const t = Math.trunc(n)
  return Math.max(min, Math.min(max, t))
}

const normalizeDuration = (duration: unknown) => {
  const n = typeof duration === 'number' ? duration : Number(duration)
  if ([4, 6, 8].includes(n)) return n
  return 8
}

const mapModelId = (model: string) => {
  if (model === 'veo3.1') return 'veo-3.1-generate-001'
  if (model === 'veo3.1fast') return 'veo-3.1-fast-generate-001'
  return model
}

const extractImage = async (imgUrl?: string) => {
  if (!imgUrl) return { bytesBase64Encoded: '', mimeType: '' }
  if (imgUrl.startsWith('data:image')) {
    const [prefix, b64] = imgUrl.split(',', 2)
    const match = prefix.match(/^data:([^;]+);base64$/)
    return { bytesBase64Encoded: b64 || '', mimeType: match?.[1] || '' }
  }
  const imgRes = await withRetry(
    () =>
      axios.get(imgUrl, {
        responseType: 'arraybuffer',
        timeout: 20_000,
      }),
    { retries: 2, minDelayMs: 500 }
  )
  return {
    bytesBase64Encoded: Buffer.from(imgRes.data).toString('base64'),
    mimeType: String(imgRes.headers?.['content-type'] || ''),
  }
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

export const createVeoTask = async (params: {
  input: VeoCreateTaskInput
  googleProjectId: string
  googleLocation: string
  googleAuth: GoogleAuth
  googleAxios: AxiosInstance
}) => {
  const { input, googleProjectId, googleLocation, googleAuth, googleAxios } = params
  const requestId = `veo-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`

  const model = input.model || 'veo3.1'
  const modelId = mapModelId(model)
  const durationSeconds = normalizeDuration(input.duration)
  const seed = clampInt(input.seed, 0, 2147483647)
  const vertexResolution = input.resolution === '4K' ? '4k' : input.resolution === '1080P' ? '1080p' : input.resolution === '720P' ? '720p' : undefined

  console.log(
    `[Veo ${requestId}] start model=${modelId} location=${googleLocation} duration=${durationSeconds}s resolution=${vertexResolution || 'default'} seed=${seed ?? 'none'} promptLen=${input.prompt?.length ?? 0}`
  )

  let accessToken: { token?: string | null }
  try {
    const client = await googleAuth.getClient()
    accessToken = await client.getAccessToken()
  } catch (e: any) {
    const code = e?.code ? String(e.code) : ''
    const msg = e?.message ? String(e.message) : '获取 Google Access Token 失败'
    const looksLikeTokenNetworkIssue =
      msg.includes('oauth2.googleapis.com/token') ||
      code === 'ETIMEDOUT' ||
      code === 'ECONNRESET' ||
      code === 'ENOTFOUND' ||
      code === 'ECONNREFUSED'
    const err: any = new Error(msg)
    err.status = 502
    err.data = looksLikeTokenNetworkIssue
      ? {
          message: '获取 Google Access Token 失败（网络无法访问 oauth2.googleapis.com），请配置 HTTPS_PROXY 或 https_proxy 后重启后端',
          error: msg,
          code,
        }
      : { message: msg, error: msg, code }
    throw err
  }

  const vertexBaseUrl = `https://${googleLocation}-aiplatform.googleapis.com`
  const endpoint = `${vertexBaseUrl}/v1/projects/${googleProjectId}/locations/${googleLocation}/publishers/google/models/${modelId}:predictLongRunning`
  const endpointBeta = `${vertexBaseUrl}/v1beta1/projects/${googleProjectId}/locations/${googleLocation}/publishers/google/models/${modelId}:predictLongRunning`

  const image = await extractImage(input.img_url)
  const endImage = await extractImage(input.end_img_url)
  console.log(
    `[Veo ${requestId}] inputs image=${image.bytesBase64Encoded ? `${Math.round(image.bytesBase64Encoded.length / 1024)}KB` : 'none'} end_image=${
      endImage.bytesBase64Encoded ? `${Math.round(endImage.bytesBase64Encoded.length / 1024)}KB` : 'none'
    }`
  )
  const instance: any = { prompt: input.prompt }
  if (image.bytesBase64Encoded) {
    instance.image = {
      bytesBase64Encoded: image.bytesBase64Encoded,
      ...(image.mimeType ? { mimeType: image.mimeType } : {}),
    }
  }
  if (endImage.bytesBase64Encoded) {
    instance.end_image = {
      bytesBase64Encoded: endImage.bytesBase64Encoded,
      ...(endImage.mimeType ? { mimeType: endImage.mimeType } : {}),
    }
  }

  const payload = {
    instances: [instance],
    parameters: {
      sampleCount: 1,
      durationSeconds,
      ...(vertexResolution ? { resolution: vertexResolution } : {}),
      ...(input.negative_prompt ? { negativePrompt: input.negative_prompt } : {}),
      ...(typeof input.generate_audio === 'boolean' ? { generateAudio: input.generate_audio } : {}),
      ...(seed !== undefined ? { seed } : {}),
    },
  }

  const headers = {
    Authorization: `Bearer ${accessToken.token}`,
    'Content-Type': 'application/json',
  }

  let startResponse: any
  try {
    console.log(`[Veo ${requestId}] submit predictLongRunning -> ${endpoint}`)
    startResponse = await googleAxios.post(endpoint, payload, { headers, timeout: 60_000 })
  } catch (e: any) {
    if (e?.response?.status === 404) {
      console.log(`[Veo ${requestId}] submit 404, retrying v1beta1 -> ${endpointBeta}`)
      startResponse = await googleAxios.post(endpointBeta, payload, { headers, timeout: 60_000 })
    } else {
      console.error(`[Veo ${requestId}] submit failed`, e?.message || e)
      throw e
    }
  }

  const operationName = startResponse.data?.name
  if (!operationName) {
    const err: any = new Error('Vertex 未返回 operation name')
    err.status = 502
    err.data = { message: 'Vertex 未返回 operation name', error: 'Vertex 未返回 operation name', raw: startResponse.data }
    throw err
  }
  console.log(`[Veo ${requestId}] operationName=${operationName}`)

  const fetchEndpoint = `${vertexBaseUrl}/v1/projects/${googleProjectId}/locations/${googleLocation}/publishers/google/models/${modelId}:fetchPredictOperation`
  const fetchEndpointBeta = `${vertexBaseUrl}/v1beta1/projects/${googleProjectId}/locations/${googleLocation}/publishers/google/models/${modelId}:fetchPredictOperation`

  const startAt = Date.now()
  let operationData: any = undefined
  let pollCount = 0

  while (Date.now() - startAt < 8 * 60 * 1000) {
    if (operationData && Boolean(operationData?.done || operationData?.response || operationData?.error)) break
    await sleep(5000)

    let fetchRes: any
    try {
      pollCount += 1
      if (pollCount === 1 || pollCount % 3 === 0) {
        console.log(`[Veo ${requestId}] polling #${pollCount} elapsed=${Math.round((Date.now() - startAt) / 1000)}s`)
      }
      fetchRes = await googleAxios.post(fetchEndpoint, { operationName }, { headers, timeout: 60_000 })
    } catch (e: any) {
      if (e?.response?.status === 404) {
        fetchRes = await googleAxios.post(fetchEndpointBeta, { operationName }, { headers, timeout: 60_000 })
      } else if (shouldRetry(e)) {
        await sleep(1000)
        continue
      } else {
        throw e
      }
    }
    operationData = fetchRes.data
  }

  const finished = Boolean(operationData?.done || operationData?.response || operationData?.error)
  if (!finished) {
    const err: any = new Error('Vertex 操作超时')
    err.status = 504
    err.data = { message: 'Vertex 操作超时', error: 'Vertex 操作超时', operation: operationName }
    throw err
  }

  if (operationData?.error) {
    console.error(`[Veo ${requestId}] operation error`, operationData?.error)
    const err: any = new Error(operationData.error?.message || 'Vertex 操作失败')
    err.status = 502
    err.data = {
      message: operationData.error?.message || 'Vertex 操作失败',
      error: operationData.error?.message || 'Vertex 操作失败',
      details: operationData.error,
    }
    throw err
  }

  const responsePayload = operationData?.response || {}
  const videos = responsePayload?.videos
  const firstVideo = Array.isArray(videos) ? videos[0] : undefined

  const predictions = responsePayload?.predictions
  const firstPrediction = Array.isArray(predictions) ? predictions[0] : undefined

  const videoBytes =
    firstVideo?.bytesBase64Encoded ||
    firstPrediction?.video?.bytesBase64Encoded ||
    firstPrediction?.video?.videoBytes ||
    firstPrediction?.bytesBase64Encoded ||
    firstPrediction?.bytes

  let videoDataUrl: string | undefined
  if (videoBytes) {
    console.log(`[Veo ${requestId}] got inline video bytes`)
    videoDataUrl = `data:video/mp4;base64,${videoBytes}`
  } else {
    const gcsUri = firstVideo?.gcsUri || firstPrediction?.video?.gcsUri || firstPrediction?.gcsUri
    if (typeof gcsUri === 'string' && gcsUri.startsWith('gs://')) {
      console.log(`[Veo ${requestId}] downloading from gcsUri=${gcsUri}`)
      const withoutScheme = gcsUri.slice('gs://'.length)
      const [bucket, ...rest] = withoutScheme.split('/')
      const objectName = rest.join('/')
      if (bucket && objectName) {
        const mediaUrl = `https://storage.googleapis.com/storage/v1/b/${bucket}/o/${encodeURIComponent(objectName)}?alt=media`
        const mediaRes = await withRetry(
          () =>
            googleAxios.get(mediaUrl, {
              headers: { Authorization: `Bearer ${accessToken.token}` },
              responseType: 'arraybuffer',
              timeout: 120_000,
            }),
          { retries: 2, minDelayMs: 500 }
        )
        const b64 = Buffer.from(mediaRes.data).toString('base64')
        videoDataUrl = `data:video/mp4;base64,${b64}`
      }
    }
  }

  if (!videoDataUrl) {
    const err: any = new Error('未能从 Vertex 响应解析视频')
    err.status = 502
    err.data = { message: '未能从 Vertex 响应解析视频', error: '未能从 Vertex 响应解析视频', raw: operationData }
    throw err
  }
  console.log(`[Veo ${requestId}] done elapsed=${Math.round((Date.now() - startAt) / 1000)}s`)

  return {
    task_id: 'vertex-' + Date.now(),
    task_status: 'SUCCEEDED',
    output: {
      video_url: videoDataUrl,
    },
  }
}
