import type { Router } from 'express'
import type { AxiosInstance } from 'axios'
import type { GoogleAuth } from 'google-auth-library'
import { createVeoTask } from '../services/veo.ts'
import { ok, fail } from '../lib/apiResponse.ts'
import { createRateLimit } from '../lib/rateLimit.ts'
import type { TaskStore } from '../storage/taskStore.ts'

export const registerVertexRoutes = (router: Router, deps: {
  googleProjectId?: string
  googleLocation: string
  googleAuth: GoogleAuth
  googleAxios: AxiosInstance
  taskStore?: TaskStore
}) => {
  const promptMaxLen = 2000

  router.post(
    '/vertex/tasks',
    createRateLimit({
      windowMs: 60_000,
      max: 6,
      onLimit: ({ retryAfterSeconds }) => ({
        status: 429,
        body: fail({
          message: `请求过于频繁，请在 ${retryAfterSeconds}s 后重试`,
          error: 'RATE_LIMITED',
          code: 'RATE_LIMITED',
          status: 429,
        }),
      }),
    }),
    async (req, res) => {
    const startedAt = Date.now()
    try {
      if (!deps.googleProjectId) {
        res.status(500).json(fail({ message: 'GOOGLE_PROJECT_ID 未配置', error: 'GOOGLE_PROJECT_ID 未配置', code: 'CONFIG_MISSING', status: 500 }))
        return
      }

      const input = req.body ?? {}
      const prompt = input?.prompt
      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json(fail({ message: 'prompt 必填', error: 'prompt 必填', code: 'VALIDATION', status: 400 }))
        return
      }
      if (prompt.trim().length > promptMaxLen) {
        res.status(400).json(fail({ message: `prompt 过长（最大 ${promptMaxLen} 字符）`, error: 'prompt 过长', code: 'VALIDATION', status: 400 }))
        return
      }

      const data = await createVeoTask({
        input: { ...input, prompt: prompt.trim() },
        googleProjectId: deps.googleProjectId,
        googleLocation: deps.googleLocation,
        googleAuth: deps.googleAuth,
        googleAxios: deps.googleAxios,
      })

      const taskId = String((data as any)?.task_id || '')
      if (taskId && deps.taskStore) {
        const videoUrl = (data as any)?.output?.video_url
        const videoFile = typeof videoUrl === 'string' ? await deps.taskStore.ensureVideoFromDataUrl(taskId, videoUrl) : undefined
        await deps.taskStore.upsert({
          id: taskId,
          provider: 'veo',
          model: input?.model,
          prompt: input?.prompt,
          resolution: input?.resolution,
          duration: input?.duration,
          status: 'SUCCEEDED',
          createdAt: startedAt,
          updatedAt: Date.now(),
          videoUrl: typeof videoUrl === 'string' ? videoUrl : undefined,
          ...(videoFile ? { videoFile } : {}),
        })
      }

      res.json(ok(data))
    } catch (error: any) {
      const status = Number(error?.status) || error?.response?.status || 500
      const data = error?.data || error?.response?.data
      if (typeof data === 'string') {
        res.status(status).json(fail({ message: 'Vertex 请求失败', error: error?.message || 'Vertex 请求失败', code: 'UPSTREAM_ERROR', status }))
        return
      }
      const prompt = req.body?.prompt
      const model = req.body?.model
      if (deps.taskStore && prompt) {
        const failedId = `veo-failed-${startedAt}`
        await deps.taskStore.upsert({
          id: failedId,
          provider: 'veo',
          model,
          prompt,
          resolution: req.body?.resolution,
          duration: req.body?.duration,
          status: 'FAILED',
          error: (data?.message || data?.error || error?.message || 'Vertex 请求失败') as string,
          createdAt: startedAt,
          updatedAt: Date.now(),
          raw: data || undefined,
        })
      }
      res.status(status).json(
        fail(
          (data?.message || data?.error)
            ? { ...data, code: data?.code || 'UPSTREAM_ERROR', status }
            : { message: error?.message || 'Vertex 请求失败', error: error?.message || 'Vertex 请求失败', code: 'UPSTREAM_ERROR', status }
        )
      )
    }
    }
  )
}
