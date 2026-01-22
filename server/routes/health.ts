import type { Router } from 'express'

export const registerHealthRoute = (router: Router, deps: {
  dashscopeConfigured: boolean
  dashscopeBaseUrl: string
  vertexConfigured: boolean
  googleLocation: string
  httpsProxyConfigured: boolean
}) => {
  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      dashscopeConfigured: deps.dashscopeConfigured,
      dashscopeBaseUrl: deps.dashscopeBaseUrl,
      vertexConfigured: deps.vertexConfigured,
      googleLocation: deps.googleLocation,
      httpsProxyConfigured: deps.httpsProxyConfigured,
    })
  })
}

