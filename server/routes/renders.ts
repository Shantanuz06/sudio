import { Router } from 'express'
import { getJob } from '../store'
import { ensureThumbnail } from '../thumbnails'
import { param } from '../http'

const router = Router()

router.get('/:jobId', (req, res) => {
  const job = getJob(param(req.params.jobId))
  if (!job) {
    res.status(404).json({ error: 'Render job not found.' })
    return
  }
  res.json(job)
})

router.get('/:jobId/thumb/:fileName', async (req, res) => {
  const job = getJob(param(req.params.jobId))
  if (!job) {
    res.status(404).json({ error: 'Render job not found.' })
    return
  }
  const fileName = param(req.params.fileName)
  if (!job.outputs.some((output) => output.fileName === fileName)) {
    res.status(404).json({ error: 'Render output not found.' })
    return
  }
  try {
    const thumbPath = await ensureThumbnail(job.projectId, job.id, fileName)
    res.setHeader('Cache-Control', 'public, max-age=86400')
    res.sendFile(thumbPath)
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Could not generate the thumbnail.',
    })
  }
})

export default router
