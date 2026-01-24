import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fs from 'node:fs'
import path from 'node:path'
import { GoogleAuth } from 'google-auth-library'
import { loadConfig } from './config.ts'
import { createGoogleAxios } from './http/googleAxios.ts'
import { registerHealthRoute } from './routes/health.ts'
import { registerVertexRoutes } from './routes/vertex.ts'
import { registerWanRoutes } from './routes/wan.ts'
import { registerTaskRoutes } from './routes/tasks.ts'
import registerMiMoRoutes from './routes/mimo.ts'
import { createTaskStore } from './storage/taskStore.ts'
import { createImageStore } from './storage/imageStore.ts'

dotenv.config({ path: path.resolve(process.cwd(), '../.env') })

const config = loadConfig()
const app = express()

app.disable('x-powered-by')
app.use(cors())
app.use(express.json({ limit: '25mb' }))

// GoogleAuth will automatically look for GOOGLE_APPLICATION_CREDENTIALS env var
const googleAuth = new GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/cloud-platform'],
})

const googleAxios = createGoogleAxios(config.httpsProxy)

const apiRouter = express.Router()

const taskStore = createTaskStore(config.dataDir)
await taskStore.init()

const imageStore = createImageStore(config.dataDir)
await imageStore.init()

registerHealthRoute(apiRouter, {
  dashscopeConfigured: Boolean(config.dashscopeApiKey),
  dashscopeBaseUrl: config.dashscopeBaseUrl,
  vertexConfigured: Boolean(config.googleProjectId),
  googleLocation: config.googleLocation,
  httpsProxyConfigured: Boolean(config.httpsProxy),
})

registerVertexRoutes(apiRouter, {
  googleProjectId: config.googleProjectId,
  googleLocation: config.googleLocation,
  googleAuth,
  googleAxios,
  taskStore,
  imageStore,
})

registerWanRoutes(apiRouter, {
  dashscopeApiKey: config.dashscopeApiKey,
  dashscopeBaseUrl: config.dashscopeBaseUrl,
  taskStore,
})

registerTaskRoutes(apiRouter, {
  store: taskStore,
  dataDir: config.dataDir,
})

// Register MiMo routes
apiRouter.use('/mimo', registerMiMoRoutes)

app.use('/api', apiRouter)

// Serve saved images
const imagesDir = path.join(path.isAbsolute(config.dataDir) ? config.dataDir : path.resolve(process.cwd(), config.dataDir), 'images')
app.use('/images', express.static(imagesDir))

const distDir = path.resolve(process.cwd(), '../dist')
const indexHtml = path.join(distDir, 'index.html')
if (fs.existsSync(indexHtml)) {
  app.use(express.static(distDir))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(indexHtml)
  })
}

app.listen(config.port, () => {
  console.log(`Server running at http://localhost:${config.port}`)
})
