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

export const RenderPanel: React.FC<{
  jobs: RenderJob[]
  sponsorCount: number
  starting: RenderMode | null
  error: string | null
  onRender: (mode: RenderMode) => void
}> = ({ jobs, sponsorCount, starting, error, onRender }) => {
  const latest = jobs[0]
  const active = jobs.find(isActive)
  const progress = Math.round((latest?.progress ?? 0) * 100)
  const disabled = Boolean(active) || starting !== null

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Render</h3>
          <p className="card-subtitle">Export the saved project as MP4 files.</p>
        </div>
      </div>
      <div className="card-body">
        {error ? <p className="inline-error">{error}</p> : null}

        <div className="render-actions">
          <button
            type="button"
            className="btn primary"
            disabled={disabled}
            onClick={() => onRender('combined')}
          >
            {starting === 'combined' ? 'Starting...' : 'Render combined video'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={disabled || sponsorCount === 0}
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
                {latest.mode === 'combined' ? 'Combined' : 'Individual'} ·{' '}
                {formatDate(latest.createdAt)}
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
            {latest.outputs.length > 0 ? (
              <ul className="output-list">
                {latest.outputs.map((output) => (
                  <li key={output.fileName}>
                    <span>{output.label}</span>
                    <a className="btn small ghost" href={output.url} download={output.fileName}>
                      Download MP4
                    </a>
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
                  <span>
                    {job.mode === 'combined' ? 'Combined' : 'Individual'} ·{' '}
                    {statusLabel[job.status]} · {formatDate(job.createdAt)}
                  </span>
                  {job.outputs.length > 0 ? (
                    <a href={job.outputs[0].url} download={job.outputs[0].fileName}>
                      Download
                    </a>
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
