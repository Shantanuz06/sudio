import type React from 'react'
import type { RenderJob, RenderMode, RenderStatus } from '../../../shared/jobs'

const statusLabel: Record<RenderStatus, string> = {
  queued: 'Queued',
  bundling: 'Preparing engine',
  rendering: 'Rendering',
  completed: 'Completed',
  failed: 'Failed',
}

const isActive = (job: RenderJob): boolean =>
  job.status === 'queued' || job.status === 'bundling' || job.status === 'rendering'

const formatDate = (iso: string): string => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString()
}

const renderDurationSeconds = (job: RenderJob): number | null => {
  const start = new Date(job.createdAt).getTime()
  const end = job.updatedAt ? new Date(job.updatedAt).getTime() : Date.now()
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return null
  }
  return Math.max(0, (end - start) / 1000)
}

const formatDuration = (seconds: number): string => {
  return `${seconds.toFixed(1)}s`
}

const formatHms = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

const outputDurationMs = (output: { startedAt?: string; finishedAt?: string }): number | null => {
  if (!output.startedAt || !output.finishedAt) {
    return null
  }
  const start = new Date(output.startedAt).getTime()
  const end = new Date(output.finishedAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return null
  }
  return Math.max(0, end - start)
}

export const RenderPanel: React.FC<{
  jobs: RenderJob[]
  sponsorCount: number
  starting: RenderMode | null
  error: string | null
  onRender: (mode: RenderMode) => void
  individualOnly?: boolean
  blockedReason?: string | null
}> = ({
  jobs,
  sponsorCount,
  starting,
  error,
  onRender,
  individualOnly = false,
  blockedReason,
}) => {
  const latest = jobs[0]
  const active = jobs.find(isActive)
  const progress = Math.round((latest?.progress ?? 0) * 100)
  const disabled =
    Boolean(active) || starting !== null || Boolean(blockedReason) || sponsorCount === 0

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Render</h3>
          <p className="card-subtitle">
            {individualOnly
              ? 'Export one MP4 per sponsor, named after the sponsor.'
              : 'Export the saved project as MP4 files.'}
          </p>
        </div>
      </div>
      <div className="card-body">
        {error ? <p className="inline-error">{error}</p> : null}
        {blockedReason ? <p className="inline-error">{blockedReason}</p> : null}

        <div className="render-actions">
          {individualOnly ? null : (
            <button
              type="button"
              className="btn primary"
              disabled={disabled}
              onClick={() => onRender('combined')}
            >
              {starting === 'combined' ? 'Starting...' : 'Render combined video'}
            </button>
          )}
          <button
            type="button"
            className={individualOnly ? 'btn primary' : 'btn'}
            disabled={disabled}
            onClick={() => onRender('individual')}
          >
            {starting === 'individual'
              ? 'Starting...'
              : `Render ${sponsorCount} individual video${sponsorCount === 1 ? '' : 's'}`}
          </button>
        </div>
        {sponsorCount === 0 ? (
          <p className="field-hint">Add sponsors to enable individual renders.</p>
        ) : null}

        {latest ? (
          <div className={`job-card ${latest.status}`}>
            <div className="job-head">
              <span className={`badge status ${latest.status}`}>
                {statusLabel[latest.status]}
              </span>
              <span className="job-mode">
                {latest.mode === 'combined' ? 'Combined' : 'Individual'} {formatDate(latest.createdAt)}
              </span>
            </div>
            {latest.status !== 'failed' ? (
              <>
                <div className="progress-track">
                  <div className="progress-bar" style={{ width: `${progress}%` }} />
                </div>
                <div className="progress-label">{progress}%</div>
              </>
            ) : null}
            {latest.error ? <p className="inline-error">{latest.error}</p> : null}
            {latest.status === 'completed' ? (
              <div className="job-duration">
                Took {formatDuration(renderDurationSeconds(latest) ?? 0)} to render
              </div>
            ) : null}
            {latest.outputs.length > 0 ? (
              <ul className="output-list">
                {latest.outputs.map((output) => (
                  <li key={output.fileName}>
                    <span>{output.label}</span>
                    <div className="output-actions">
                      <span className="output-duration">
                        {formatHms(outputDurationMs(output) ?? 0)}
                      </span>
                      <a className="btn small ghost" href={output.url} download={output.fileName}>
                        Download MP4
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="empty small">No renders yet.</p>
        )}

        {jobs.length > 1 ? (
          <details className="recent-renders">
            <summary>Recent renders</summary>
            <ul>
              {jobs.slice(1, 8).map((job) => (
                <li key={job.id}>
                  <span className="recent-job-line">
                    {job.mode === 'combined' ? 'Combined' : 'Individual'} - {statusLabel[job.status]} - Took{' '}
                    {formatDuration(renderDurationSeconds(job) ?? 0)}
                  </span>
                  {job.outputs.length > 0 ? (
                    <ul className="output-sub-list">
                      {job.outputs.map((output) => (
                        <li key={output.fileName} className="output-sub">
                          <span>{output.label}</span>
                          <span>{formatHms(outputDurationMs(output) ?? 0)}</span>
                          <a href={output.url} download={output.fileName}>
                            Download
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </section>
  )
}