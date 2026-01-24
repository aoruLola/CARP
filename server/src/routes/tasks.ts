import type { Router } from 'express'
import path from 'node:path'
import fs from 'node:fs/promises'
import { ok, fail } from '../lib/apiResponse.ts'
import type { TaskStore } from '../storage/taskStore.ts'

export const registerTaskRoutes = (router: Router, deps: { store: TaskStore; dataDir: string }) => {
  const absDataDir = path.isAbsolute(deps.dataDir) ? deps.dataDir : path.resolve(process.cwd(), deps.dataDir)
  const keyframesDir = path.join(absDataDir, 'keyframes')
  const activeKeyframesPath = path.join(keyframesDir, 'active.json')
  const builtinKeyframesPath = path.resolve(process.cwd(), 'assets/Keyframe_Prompt.json')
  const sequencesDir = path.join(absDataDir, 'sequences')
  const videoPromptsDir = path.join(absDataDir, 'video_prompts')
  const activeVideoPromptsPath = path.join(videoPromptsDir, 'active.json')
  const builtinVideoPromptsPath = path.resolve(process.cwd(), 'assets/Video_Prompts.json')

  const readJsonFile = async (filePath: string) => {
    const content = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(content)
  }

  const atomicWriteText = async (filePath: string, content: string) => {
    const dir = path.dirname(filePath)
    await fs.mkdir(dir, { recursive: true })
    const tmpPath = `${filePath}.${Date.now()}.tmp`
    await fs.writeFile(tmpPath, content, 'utf-8')
    await fs.rename(tmpPath, filePath)
  }

  const sanitizeFileBase = (name: string) => {
    const base = name.replace(/\\/g, '/').split('/').pop() || 'keyframes'
    const noExt = base.replace(/\.[^.]+$/, '')
    const safe = noExt.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80)
    return safe || 'keyframes'
  }

  const listUploadedKeyframeFiles = async () => {
    try {
      const entries = await fs.readdir(keyframesDir, { withFileTypes: true })
      return entries
        .filter(e => e.isFile())
        .map(e => e.name)
        .filter(name => name.endsWith('.json') && name !== 'active.json')
    } catch {
      return []
    }
  }

  const getActiveKeyframesId = async () => {
    try {
      const active = await readJsonFile(activeKeyframesPath)
      const id = typeof active?.activeId === 'string' ? active.activeId : 'builtin'
      return id
    } catch {
      return 'builtin'
    }
  }

  const resolveKeyframesPathById = (id: string) => {
    if (!id || id === 'builtin') return builtinKeyframesPath
    const resolved = path.resolve(keyframesDir, id)
    const resolvedDir = path.resolve(keyframesDir) + path.sep
    if (!resolved.startsWith(resolvedDir)) return null
    return resolved
  }

  const sanitizeId = (id: string) => {
    if (!id) return ''
    const safe = id.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 120)
    return safe
  }

  const resolveSequencePath = (jobId: string) => {
    const safe = sanitizeId(jobId)
    if (!safe) return null
    const resolved = path.resolve(sequencesDir, `${safe}.json`)
    const resolvedDir = path.resolve(sequencesDir) + path.sep
    if (!resolved.startsWith(resolvedDir)) return null
    return resolved
  }

  const loadSequence = async (jobId: string) => {
    const filePath = resolveSequencePath(jobId)
    if (!filePath) return null
    try {
      return await readJsonFile(filePath)
    } catch {
      return null
    }
  }

  const saveSequence = async (jobId: string, sequence: any) => {
    const filePath = resolveSequencePath(jobId)
    if (!filePath) return null
    await atomicWriteText(filePath, JSON.stringify(sequence, null, 2))
    return filePath
  }

  const listSequences = async (limit: number) => {
    try {
      const entries = await fs.readdir(sequencesDir, { withFileTypes: true })
      const files = entries.filter(e => e.isFile() && e.name.endsWith('.json')).map(e => e.name)
      const stats = await Promise.all(
        files.map(async name => {
          const filePath = path.join(sequencesDir, name)
          const st = await fs.stat(filePath)
          return { name, mtimeMs: st.mtimeMs }
        })
      )
      stats.sort((a, b) => b.mtimeMs - a.mtimeMs)
      return stats.slice(0, limit)
    } catch {
      return []
    }
  }

  const listUploadedVideoPromptFiles = async () => {
    try {
      const entries = await fs.readdir(videoPromptsDir, { withFileTypes: true })
      return entries
        .filter(e => e.isFile())
        .map(e => e.name)
        .filter(name => name.endsWith('.json') && name !== 'active.json')
    } catch {
      return []
    }
  }

  const getActiveVideoPromptsId = async () => {
    try {
      const active = await readJsonFile(activeVideoPromptsPath)
      const id = typeof active?.activeId === 'string' ? active.activeId : 'builtin'
      return id
    } catch {
      return 'builtin'
    }
  }

  const resolveVideoPromptsPathById = (id: string) => {
    if (!id || id === 'builtin') return builtinVideoPromptsPath
    const resolved = path.resolve(videoPromptsDir, id)
    const resolvedDir = path.resolve(videoPromptsDir) + path.sep
    if (!resolved.startsWith(resolvedDir)) return null
    return resolved
  }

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

  router.get('/keyframes', async (_req, res) => {
    try {
      const activeId = await getActiveKeyframesId()
      const filePath = resolveKeyframesPathById(activeId)
      if (!filePath) {
        res.status(400).json(fail({ message: '非法 Keyframe 源', error: 'INVALID_SOURCE', code: 'INVALID_SOURCE', status: 400 }))
        return
      }
      const json = await readJsonFile(filePath)
      res.json(ok(json))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取 Keyframe 文件失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.get('/keyframes/sources', async (_req, res) => {
    try {
      const activeId = await getActiveKeyframesId()
      const uploaded = await listUploadedKeyframeFiles()
      const sources = [
        { id: 'builtin', name: '内置 Keyframe_Prompt.json', kind: 'builtin' as const },
        ...uploaded.map(id => ({ id, name: id, kind: 'uploaded' as const })),
      ]
      res.json(ok({ sources, activeId }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取 Keyframe 源列表失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.post('/keyframes/active', async (req, res) => {
    try {
      const id = String(req.body?.id || '')
      if (!id) {
        res.status(400).json(fail({ message: '缺少 id', error: 'MISSING_ID', code: 'MISSING_ID', status: 400 }))
        return
      }
      if (id !== 'builtin') {
        const filePath = resolveKeyframesPathById(id)
        if (!filePath) {
          res.status(400).json(fail({ message: '非法 Keyframe 源', error: 'INVALID_SOURCE', code: 'INVALID_SOURCE', status: 400 }))
          return
        }
        await fs.access(filePath)
      }
      await atomicWriteText(activeKeyframesPath, JSON.stringify({ activeId: id }, null, 2))
      res.json(ok({ activeId: id }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '设置 Keyframe 源失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })

  router.post('/keyframes/upload', async (req, res) => {
    try {
      const raw = req.body?.json ?? req.body
      if (!raw || typeof raw !== 'object') {
        res.status(400).json(fail({ message: '无效 JSON', error: 'INVALID_JSON', code: 'INVALID_JSON', status: 400 }))
        return
      }
      const keyframes = (raw as any).keyframes
      if (!Array.isArray(keyframes) || keyframes.length === 0) {
        res.status(400).json(fail({ message: 'JSON 中缺少 keyframes 数组', error: 'INVALID_SCHEMA', code: 'INVALID_SCHEMA', status: 400 }))
        return
      }
      const name = typeof req.body?.name === 'string' ? req.body.name : 'keyframes.json'
      const idBase = sanitizeFileBase(name)
      const id = `${Date.now()}_${idBase}.json`
      const filePath = path.join(keyframesDir, id)
      await atomicWriteText(filePath, JSON.stringify(raw, null, 2))
      await atomicWriteText(activeKeyframesPath, JSON.stringify({ activeId: id }, null, 2))
      res.json(ok({ id, activeId: id }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '上传 Keyframe JSON 失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })

  router.get('/sequences', async (req, res) => {
    try {
      const limit = Math.max(1, Math.min(200, Number(req.query.limit || 50)))
      const entries = await listSequences(limit)
      const sequences = await Promise.all(
        entries.map(async e => {
          const jobId = e.name.replace(/\.json$/, '')
          const seq = await loadSequence(jobId)
          return {
            jobId,
            createdAt: Number(seq?.createdAt) || undefined,
            updatedAt: Number(seq?.updatedAt) || undefined,
            frameCount: Array.isArray(seq?.frames) ? seq.frames.length : undefined,
            keyframeSourceId: typeof seq?.keyframeSourceId === 'string' ? seq.keyframeSourceId : undefined,
          }
        })
      )
      res.json(ok({ sequences }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取序列列表失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.get('/sequences/:jobId', async (req, res) => {
    try {
      const jobId = String(req.params.jobId || '')
      const seq = await loadSequence(jobId)
      if (!seq) {
        res.status(404).json(fail({ message: '序列不存在', error: 'NOT_FOUND', code: 'NOT_FOUND', status: 404 }))
        return
      }
      res.json(ok({ sequence: seq }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取序列失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.post('/sequences', async (req, res) => {
    try {
      const input = req.body ?? {}
      const rawJobId = typeof input?.jobId === 'string' ? input.jobId : `job-${Date.now()}`
      const jobId = sanitizeId(rawJobId)
      if (!jobId) {
        res.status(400).json(fail({ message: '无效 jobId', error: 'INVALID_ID', code: 'INVALID_ID', status: 400 }))
        return
      }
      const now = Date.now()
      const existing = await loadSequence(jobId)
      const keyframeSourceId = typeof input?.keyframeSourceId === 'string' ? input.keyframeSourceId : existing?.keyframeSourceId
      const sequence = {
        jobId,
        createdAt: Number(existing?.createdAt) || now,
        updatedAt: now,
        ...(keyframeSourceId ? { keyframeSourceId } : {}),
        frames: Array.isArray(existing?.frames) ? existing.frames : [],
      }
      await saveSequence(jobId, sequence)
      res.json(ok({ jobId }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '创建序列失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })

  router.post('/sequences/:jobId/frame', async (req, res) => {
    try {
      const jobId = String(req.params.jobId || '')
      const safeJobId = sanitizeId(jobId)
      if (!safeJobId) {
        res.status(400).json(fail({ message: '无效 jobId', error: 'INVALID_ID', code: 'INVALID_ID', status: 400 }))
        return
      }
      const index = Number(req.body?.index)
      const imageUrl = String(req.body?.imageUrl || '')
      const keyframeId = req.body?.keyframeId
      if (!Number.isFinite(index) || index < 1 || index > 10_000) {
        res.status(400).json(fail({ message: '无效 index', error: 'INVALID_INDEX', code: 'INVALID_INDEX', status: 400 }))
        return
      }
      if (!imageUrl) {
        res.status(400).json(fail({ message: '无效 imageUrl', error: 'INVALID_IMAGE_URL', code: 'INVALID_IMAGE_URL', status: 400 }))
        return
      }

      const now = Date.now()
      const existing = (await loadSequence(safeJobId)) || { jobId: safeJobId, createdAt: now, frames: [] as any[] }
      const frames: any[] = Array.isArray(existing.frames) ? existing.frames : []
      const idx = frames.findIndex(f => Number(f?.index) === index)
      const frame = { index, imageUrl, ...(Number.isFinite(Number(keyframeId)) ? { keyframeId: Number(keyframeId) } : {}) }
      if (idx >= 0) frames[idx] = { ...frames[idx], ...frame }
      else frames.push(frame)
      frames.sort((a, b) => Number(a.index) - Number(b.index))

      const sequence = {
        ...existing,
        jobId: safeJobId,
        createdAt: Number(existing?.createdAt) || now,
        updatedAt: now,
        frames,
      }
      await saveSequence(safeJobId, sequence)
      res.json(ok({ jobId: safeJobId, frame }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '更新序列失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })

  router.get('/video-prompts', async (_req, res) => {
    try {
      const activeId = await getActiveVideoPromptsId()
      const filePath = resolveVideoPromptsPathById(activeId)
      if (!filePath) {
        res.status(400).json(fail({ message: '非法 video_prompts 源', error: 'INVALID_SOURCE', code: 'INVALID_SOURCE', status: 400 }))
        return
      }
      let json: any
      try {
        json = await readJsonFile(filePath)
      } catch {
        json = { video_prompts: [] }
      }
      res.json(ok(json))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取 video_prompts 失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.get('/video-prompts/sources', async (_req, res) => {
    try {
      const activeId = await getActiveVideoPromptsId()
      const uploaded = await listUploadedVideoPromptFiles()
      let builtinName = '内置 Video_Prompts.json'
      try {
        await fs.access(builtinVideoPromptsPath)
      } catch {
        builtinName = '内置(空)'
      }
      const sources = [
        { id: 'builtin', name: builtinName, kind: 'builtin' as const },
        ...uploaded.map(id => ({ id, name: id, kind: 'uploaded' as const })),
      ]
      res.json(ok({ sources, activeId }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '读取 video_prompts 源列表失败', error: e.message, code: 'FILE_READ_ERROR', status: 500 }))
    }
  })

  router.post('/video-prompts/active', async (req, res) => {
    try {
      const id = String(req.body?.id || '')
      if (!id) {
        res.status(400).json(fail({ message: '缺少 id', error: 'MISSING_ID', code: 'MISSING_ID', status: 400 }))
        return
      }
      if (id !== 'builtin') {
        const filePath = resolveVideoPromptsPathById(id)
        if (!filePath) {
          res.status(400).json(fail({ message: '非法 video_prompts 源', error: 'INVALID_SOURCE', code: 'INVALID_SOURCE', status: 400 }))
          return
        }
        await fs.access(filePath)
      }
      await atomicWriteText(activeVideoPromptsPath, JSON.stringify({ activeId: id }, null, 2))
      res.json(ok({ activeId: id }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '设置 video_prompts 源失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })

  router.post('/video-prompts/upload', async (req, res) => {
    try {
      const raw = req.body?.json ?? req.body
      if (!raw || typeof raw !== 'object') {
        res.status(400).json(fail({ message: '无效 JSON', error: 'INVALID_JSON', code: 'INVALID_JSON', status: 400 }))
        return
      }
      const videoPrompts = (raw as any).video_prompts
      if (!Array.isArray(videoPrompts) || videoPrompts.length === 0) {
        res.status(400).json(fail({ message: 'JSON 中缺少 video_prompts 数组', error: 'INVALID_SCHEMA', code: 'INVALID_SCHEMA', status: 400 }))
        return
      }
      const name = typeof req.body?.name === 'string' ? req.body.name : 'video_prompts.json'
      const idBase = sanitizeFileBase(name)
      const id = `${Date.now()}_${idBase}.json`
      const filePath = path.join(videoPromptsDir, id)
      await atomicWriteText(filePath, JSON.stringify(raw, null, 2))
      await atomicWriteText(activeVideoPromptsPath, JSON.stringify({ activeId: id }, null, 2))
      res.json(ok({ id, activeId: id }))
    } catch (e: any) {
      res.status(500).json(fail({ message: '上传 video_prompts JSON 失败', error: e.message, code: 'FILE_WRITE_ERROR', status: 500 }))
    }
  })
}
