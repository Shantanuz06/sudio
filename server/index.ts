import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { PORT, RENDER_DIR, UPLOAD_DIR, ensureRuntimeDirs } from './paths'
import projectsRouter from './routes/projects'
import rendersRouter from './routes/renders'
import { listAllJobs, saveJob } from './store'

ensureRuntimeDirs()

const app = express()

for (const job of listAllJobs()) {
  if (job.status === 'queued' || job.status === 'bundling' || job.status === 'rendering') {
    job.status = 'failed'
    job.error = 'Interrupted by server restart.'
    job.progress = 0
    saveJob(job)
  }
}

app.use(cors())
app.use(express.json({ limit: '25mb' }))
app.use((_req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
  next()
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: 0 }))
app.use('/renders', express.static(RENDER_DIR, { maxAge: 0 }))
app.use('/api/projects', projectsRouter)
app.use('/api/renders', rendersRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const message = error instanceof Error ? error.message : 'Unexpected server error.'
  console.error(error)
  res.status(500).json({ error: message })
}

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Sudio API listening on http://127.0.0.1:${PORT}`)
})
