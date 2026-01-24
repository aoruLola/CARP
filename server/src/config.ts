export type AppConfig = {
  port: number
  dashscopeApiKey?: string
  dashscopeBaseUrl: string
  googleProjectId?: string
  googleLocation: string
  httpsProxy?: string
  dataDir: string
  mimoApiKey?: string
  mimoBaseUrl?: string
}

export const loadConfig = (): AppConfig => {
  const port = Number(process.env.PORT || 3000)
  const dashscopeApiKey = process.env.DASHSCOPE_API_KEY
  const dashscopeBaseUrl = process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com/api/v1'
  const googleProjectId = process.env.GOOGLE_PROJECT_ID
  const googleLocation = process.env.GOOGLE_LOCATION || 'us-central1'
  const httpsProxy = process.env.HTTPS_PROXY || process.env.https_proxy
  const dataDir = process.env.DATA_DIR || '.data'
  const mimoApiKey = process.env.MIMO_API_KEY
  const mimoBaseUrl = process.env.MIMO_BASE_URL || 'https://api.mimo.xiaomi.com/v1' // Placeholder default

  return {
    port,
    dashscopeApiKey,
    dashscopeBaseUrl,
    googleProjectId,
    googleLocation,
    httpsProxy,
    dataDir,
    mimoApiKey,
    mimoBaseUrl,
  }
}
