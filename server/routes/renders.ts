import { Router } from 'express'
import { getJob } from '../store'

const router = Router()

router.get('/:jobId', (req, res) => {
  const job = getJob(req.params.jobId)
  if (!job) {
    res.status(404).json({ error: 'Render job not found.' })
    return
  }
  res.json(job)
})

export default router
