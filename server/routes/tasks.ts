import type { Router } from 'express'
import path from 'node:path'
import { ok, fail } from '../lib/apiResponse.ts'
import type { TaskStore } from '../storage/taskStore.ts'

export const registerTaskRoutes = (router: Router, deps: { store: TaskStore; dataDir: string }) => {
  router.get('/tasks', (req, res) => {
    const limit = Math.max(1, Math.min(200, Number(req.query.limit || 50)))
    const offset = Math.max(0, Number(req.query.offset || 0))
    const tasks = deps.store.list(limit, offset).map(t => ({
      id: t.id,
      provider: t.provider,
      model: t.model,
      prompt: t.prompt,
      resolution: t.resolution,
      duration: t.duration,
      status: t.status,
      error: t.error,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      videoUrl: t.videoUrl,
      videoFile: t.videoFile,
    }))
    res.json(ok({ tasks }))
  })

  router.get('/tasks/:taskId', (req, res) => {
    const taskId = req.params.taskId
    const task = deps.store.get(taskId)
    if (!task) {
      res.status(404).json(fail({ message: '任务不存在', error: 'NOT_FOUND', code: 'NOT_FOUND', status: 404 }))
      return
    }
    res.json(ok({ task }))
  })

  router.get('/tasks/:taskId/video', async (req, res) => {
    const taskId = req.params.taskId
    const task = deps.store.get(taskId)
    if (!task?.videoFile) {
      res.status(404).json(fail({ message: '视频不存在', error: 'NOT_FOUND', code: 'NOT_FOUND', status: 404 }))
      return
    }
    const absDataDir = path.isAbsolute(deps.dataDir) ? deps.dataDir : path.resolve(process.cwd(), deps.dataDir)
    const videosDir = path.join(absDataDir, 'videos')
    const filePath = path.join(videosDir, task.videoFile)
    const resolved = path.resolve(filePath)
    const resolvedDir = path.resolve(videosDir) + path.sep
    if (!resolved.startsWith(resolvedDir)) {
      res.status(400).json(fail({ message: '非法文件路径', error: 'INVALID_PATH', code: 'INVALID_PATH', status: 400 }))
      return
    }
    res.sendFile(filePath)
  })
}
