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
  resolution?: '720P' | '1080P'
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
  negative_prompt?: string
  resolution?: '720P' | '1080P'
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
  const response = await api.post('/vertex/tasks', payload)
  return response.data as any
}

export default api;
