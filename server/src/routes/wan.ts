import type { Router } from 'express'
import { createWanI2VTask, getWanTask } from '../services/wan.ts'
import { ok, fail } from '../lib/apiResponse.ts'
import { createRateLimit } from '../lib/rateLimit.ts'
import type { TaskStore } from '../storage/taskStore.ts'

export const registerWanRoutes = (router: Router, deps: { dashscopeApiKey?: string; dashscopeBaseUrl: string; taskStore?: TaskStore }) => {
  const promptMaxLen = 2000

  router.post(
    '/wan/i2v/tasks',
    createRateLimit({
      windowMs: 60_000,
      max: 12,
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

      if (!input?.img_url || typeof input.img_url !== 'string') {
        res.status(400).json(
          fail({
            message: 'img_url 必填（支持公网 URL 或 data:... base64）',
            error: 'img_url 必填',
            code: 'VALIDATION',
            status: 400,
          })
        )
        return
      }

      const apiKey = (req.headers['x-api-key'] as string) || deps.dashscopeApiKey
      if (!apiKey) {
        res.status(500).json(
          fail({
            message: 'API Key 未配置 (请在设置中输入或配置 .env)',
            error: 'API Key 未配置',
            code: 'CONFIG_MISSING',
            status: 500,
          })
        )
        return
      }

      const result = await createWanI2VTask({
        input: { ...input, prompt: prompt.trim() },
        apiKey,
        baseUrl: deps.dashscopeBaseUrl,
      })

      const realId = result.data?.output?.task_id ?? result.data?.task_id
      if (realId && deps.taskStore) {
        await deps.taskStore.upsert({
          id: String(realId),
          provider: 'wan',
          model: input?.model,
          prompt: input?.prompt,
          resolution: input?.resolution,
          duration: input?.duration,
          status: 'PENDING',
          createdAt: startedAt,
          updatedAt: Date.now(),
          raw: result.data,
        })
      }

      res.status(result.status).json(ok(result.data))
    } catch (error: any) {
      const status = error.response?.status || 500
      const data = error.response?.data
      if (typeof data === 'string') {
        res.status(status).json(fail({ message: 'Wan 请求失败', error: error.message, code: 'UPSTREAM_ERROR', status }))
        return
      }
      const message = data?.message || data?.error || error.message || 'Wan 请求失败'
      if (deps.taskStore && req.body?.prompt) {
        await deps.taskStore.upsert({
          id: `wan-failed-${startedAt}`,
          provider: 'wan',
          model: req.body?.model,
          prompt: req.body?.prompt,
          resolution: req.body?.resolution,
          duration: req.body?.duration,
          status: 'FAILED',
          error: String(message),
          createdAt: startedAt,
          updatedAt: Date.now(),
          raw: data || undefined,
        })
      }
      res.status(status).json(fail({ message, error: data?.error || error.message, code: 'UPSTREAM_ERROR', status, details: data }))
    }
    }
  )

  router.get(
    '/wan/tasks/:taskId',
    createRateLimit({
      windowMs: 60_000,
      max: 180,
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
    try {
      const apiKey = (req.headers['x-api-key'] as string) || deps.dashscopeApiKey
      if (!apiKey) {
        res.status(500).json(fail({ message: 'API Key 未配置', error: 'API Key 未配置', code: 'CONFIG_MISSING', status: 500 }))
        return
      }

      const taskId = req.params.taskId
      if (!taskId) {
        res.status(400).json(fail({ message: 'taskId 必填', error: 'taskId 必填', code: 'VALIDATION', status: 400 }))
        return
      }

      const result = await getWanTask({ taskId, apiKey, baseUrl: deps.dashscopeBaseUrl })
      if (deps.taskStore) {
        const statusRaw = result.data?.output?.task_status ?? result.data?.task_status
        const normalizedStatus =
          statusRaw === 'SUCCEEDED' ? 'SUCCEEDED' :
          statusRaw === 'FAILED' ? 'FAILED' :
          statusRaw === 'RUNNING' ? 'RUNNING' :
          'PENDING'

        await deps.taskStore.upsert({
          id: String(taskId),
          provider: 'wan',
          model: result.data?.model,
          status: normalizedStatus,
          error: result.data?.message || result.data?.error,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          raw: result.data,
          videoUrl: result.data?.output?.video_url,
        })
      }
      res.status(result.status).json(ok(result.data))
    } catch (error: any) {
      const status = error.response?.status || 500
      const data = error.response?.data
      if (typeof data === 'string') {
        res.status(status).json(fail({ message: 'Wan 查询失败', error: error.message, code: 'UPSTREAM_ERROR', status }))
        return
      }
      const message = data?.message || data?.error || error.message || 'Wan 查询失败'
      res.status(status).json(fail({ message, error: data?.error || error.message, code: 'UPSTREAM_ERROR', status, details: data }))
    }
    }
  )
}
