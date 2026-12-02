import { Router } from 'express'
import { getJob } from '../store'
import { ensureThumbnail } from '../thumbnails'
import { ensureWhatsAppCopy } from '../whatsapp-media'
import { param } from '../http'
import type { CompressRenderResult } from '../../shared/jobs'

const router = Router()

router.get('/:jobId', (req, res) => {
  const job = getJob(param(req.params.jobId))
  if (!job) {
    res.status(404).json({ error: 'Render job not found.' })
    return
  }
  res.json(job)
})

router.post('/:jobId/compress', async (req, res) => {
  const job = getJob(param(req.params.jobId))
  if (!job) {
    res.status(404).json({ error: 'Render job not found.' })
    return
  }

  const body = req.body as { fileNames?: unknown } | null
  const requestedFileNames = Array.isArray(body?.fileNames)
    ? body.fileNames.filter((name): name is string => typeof name === 'string')
    : null
  const outputs =
    requestedFileNames && requestedFileNames.length > 0
      ? job.outputs.filter((output) => requestedFileNames.includes(output.fileName))
      : job.outputs

  if (outputs.length === 0) {
    res.status(400).json({ error: 'No matching rendered videos to compress.' })
    return
  }

  req.setTimeout(0)
  res.setTimeout(0)

  const results: CompressRenderResult[] = []
  for (const output of outputs) {
    try {
      const copy = await ensureWhatsAppCopy(job.projectId, job.id, output)
      results.push({
        fileName: output.fileName,
        sizeBytes: copy.sizeBytes,
        compressed: copy.compressed,
        url: output.url,
      })
    } catch (error) {
      results.push({
        fileName: output.fileName,
        error: error instanceof Error ? error.message : 'Could not compress the video.',
      })
    }
  }

  res.json({ results })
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
