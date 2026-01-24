import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export type WanI2VCreateTaskRequest = {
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
  seed?: number
}

export type VertexVeoCreateTaskRequest = {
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

export const createWanI2VTask = async (payload: WanI2VCreateTaskRequest, apiKey?: string) => {
  const headers = apiKey ? { 'x-api-key': apiKey } : {}
  const response = await api.post('/wan/i2v/tasks', payload, { headers })
  return response.data as any
}

export const getWanTask = async (taskId: string, apiKey?: string) => {
  const headers = apiKey ? { 'x-api-key': apiKey } : {}
  const response = await api.get(`/wan/tasks/${encodeURIComponent(taskId)}`, { headers })
  return response.data as any
}

export const createVertexTask = async (payload: VertexVeoCreateTaskRequest) => {
  const response = await api.post('/vertex/tasks', payload, { timeout: 30000 })
  return response.data as any
}

export type ImagenCreateTaskRequest = {
  model?: string
  prompt: string
  referenceImageBase64?: string
  negative_prompt?: string
  seed?: number
  jobId?: string
}

export const createImagenTask = async (payload: ImagenCreateTaskRequest) => {
  const response = await api.post('/vertex/image-generation', payload)
  return response.data as any
}

export const getKeyframes = async () => {
  const response = await api.get('/keyframes')
  return response.data as any
}

export type KeyframeSource = {
  id: string
  name: string
  kind: 'builtin' | 'uploaded'
}

export const getKeyframeSources = async () => {
  const response = await api.get('/keyframes/sources')
  return response.data as any
}

export const setActiveKeyframeSource = async (id: string) => {
  const response = await api.post('/keyframes/active', { id })
  return response.data as any
}

export const uploadKeyframeSource = async (params: { name: string; json: any }) => {
  const response = await api.post('/keyframes/upload', params)
  return response.data as any
}

export type VideoPromptSource = {
  id: string
  name: string
  kind: 'builtin' | 'uploaded'
}

export const getVideoPrompts = async () => {
  const response = await api.get('/video-prompts')
  return response.data as any
}

export const getVideoPromptSources = async () => {
  const response = await api.get('/video-prompts/sources')
  return response.data as any
}

export const setActiveVideoPromptSource = async (id: string) => {
  const response = await api.post('/video-prompts/active', { id })
  return response.data as any
}

export const uploadVideoPromptSource = async (params: { name: string; json: any }) => {
  const response = await api.post('/video-prompts/upload', params)
  return response.data as any
}

export type SequenceSummary = {
  jobId: string
  createdAt?: number
  updatedAt?: number
  frameCount?: number
  keyframeSourceId?: string
}

export const getSequences = async (params?: { limit?: number }) => {
  const response = await api.get('/sequences', { params })
  return response.data as any
}

export const getSequence = async (jobId: string) => {
  const response = await api.get(`/sequences/${encodeURIComponent(jobId)}`)
  return response.data as any
}

export const upsertSequence = async (payload: { jobId: string; keyframeSourceId?: string }) => {
  const response = await api.post('/sequences', payload)
  return response.data as any
}

export const upsertSequenceFrame = async (jobId: string, payload: { index: number; imageUrl: string; keyframeId?: number }) => {
  const response = await api.post(`/sequences/${encodeURIComponent(jobId)}/frame`, payload)
  return response.data as any
}

export type MiMoChatRequest = {
  model?: string
  prompt: string
  temperature?: number
  max_tokens?: number
}

export const createMiMoChatTask = async (payload: MiMoChatRequest, apiKey?: string) => {
  const headers = apiKey ? { 'x-api-key': apiKey } : {}
  const response = await api.post('/mimo/chat', payload, { headers })
  return response.data as any
}

export default api;
