import './env'
import fs from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { PORT, RENDER_DIR, ROOT_DIR, UPLOAD_DIR, ensureRuntimeDirs } from './paths'
import projectsRouter from './routes/projects'
import rendersRouter from './routes/renders'
import publishesRouter from './routes/publishes'
import contactsRouter from './routes/contacts'
import publishJobsRouter from './routes/publish-jobs'
import publishSettingsRouter from './routes/publish-settings'
import settingsRouter from './routes/settings'
import commonMediaRouter from './routes/common-media'
import authRouter from './routes/auth'
import { requireAuth } from './auth'
import { listAllJobs, listAllPublishJobs, saveJob, savePublishJob } from './store'

ensureRuntimeDirs()

for (const job of listAllJobs()) {
  if (job.status === 'queued' || job.status === 'bundling' || job.status === 'rendering') {
    job.status = 'failed'
    job.error = 'Interrupted by server restart.'
    job.progress = 0
    saveJob(job)
  }
}

for (const job of listAllPublishJobs()) {
  if (job.status === 'queued' || job.status === 'running') {
    job.status = 'failed'
    job.error = 'Interrupted by server restart.'
    savePublishJob(job)
  }
}

const app = express()

app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use((_req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  next()
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRouter)
app.use('/uploads', requireAuth, express.static(UPLOAD_DIR, { maxAge: 0 }))
app.use('/renders', requireAuth, express.static(RENDER_DIR, { maxAge: 0 }))
app.use('/api', requireAuth)
app.use('/api/projects', projectsRouter)
app.use('/api/projects', publishesRouter)
app.use('/api/projects', contactsRouter)
app.use('/api/projects', publishJobsRouter)
app.use('/api/projects', publishSettingsRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/common-media', commonMediaRouter)
app.use('/api/renders', rendersRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

const distDir = path.join(ROOT_DIR, 'dist')
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next()
      return
    }
    if (
      req.path === '/api' ||
      req.path.startsWith('/api/') ||
      req.path === '/uploads' ||
      req.path.startsWith('/uploads/') ||
      req.path === '/renders' ||
      req.path.startsWith('/renders/')
    ) {
      next()
      return
    }
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const message = error instanceof Error ? error.message : 'Unexpected server error.'
  console.error(error)
  res.status(500).json({ error: message })
}

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Sudio API listening on http://127.0.0.1:${PORT}`)
})
