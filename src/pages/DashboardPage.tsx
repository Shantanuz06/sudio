import { useEffect, useState } from 'react'
import type React from 'react'
import { FORMAT_META, getFormatMeta } from '../../shared/formats'
import type { Project } from '../../shared/project'
import { api } from '../app/api'
import { goTo } from '../app/useHashRoute'
import { CommonMediaPanel } from '../components/dashboard/CommonMediaPanel'
import { SettingsPanel } from '../components/dashboard/SettingsPanel'

type DashboardTab = 'projects' | 'settings' | 'common-media'

const formatDate = (iso: string): string => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString()
}

export const DashboardPage: React.FC = () => {
  const [tab, setTab] = useState<DashboardTab>('projects')
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [formatId, setFormatId] = useState('')
  const [creating, setCreating] = useState(false)

  const loadProjects = async () => {
    try {
      const loaded = await api.listProjects()
      setProjects(loaded)
      setError(null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    api
      .listProjects()
      .then((loaded) => {
        if (!cancelled) {
          setProjects(loaded)
          setError(null)
          setLoading(false)
        }
      })
      .catch((loadError) => {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load projects.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const refreshProjects = () => {
    setLoading(true)
    setError(null)
    void loadProjects()
  }

  const createProject = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Enter a project name.')
      return
    }
    if (!formatId) {
      setError('Choose an event format.')
      return
    }
    setCreating(true)
    setError(null)
    try {
      const project = await api.createProject(name.trim(), formatId)
      goTo(`/project/${project.id}`)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Could not create project.')
    } finally {
      setCreating(false)
    }
  }

  const removeProject = async (project: Project) => {
    if (!window.confirm(`Delete "${project.name}"? This removes its uploads and renders.`)) {
      return
    }
    try {
      await api.deleteProject(project.id)
      setProjects((current) => current.filter((item) => item.id !== project.id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete project.')
    }
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">S</span>
          <div>
            <strong>Sudio</strong>
            <span>By shantanuz06 </span>
          </div>
        </div>
        <nav className="dashboard-tabs" aria-label="Dashboard sections">
          <button
            type="button"
            className={`dashboard-tab${tab === 'projects' ? ' active' : ''}`}
            onClick={() => setTab('projects')}
          >
            Projects
          </button>
          <button
            type="button"
            className={`dashboard-tab${tab === 'settings' ? ' active' : ''}`}
            onClick={() => setTab('settings')}
          >
            Settings
          </button>
          <button
            type="button"
            className={`dashboard-tab${tab === 'common-media' ? ' active' : ''}`}
            onClick={() => setTab('common-media')}
          >
            Common Media
          </button>
        </nav>
        <div className="topbar-actions">
          <span className="badge">Internal</span>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => {
              void api.logout().then(() => window.location.reload())
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {tab === 'settings' ? <SettingsPanel /> : null}
        {tab === 'common-media' ? <CommonMediaPanel /> : null}
        {tab === 'projects' ? (
          <>
        <section className="panel create-panel">
          <div className="panel-heading">
            <div>
              <h1>Create a video project</h1>
              <p>
                {formatId === 'start-segment-tail'
                  ? 'Cut one base video into a shared start, sponsor segments and a shared tail.'
                  : formatId === ''
                    ? 'Pick a format below, then name your project.'
                    : 'Choose an event format, then build the opening, sponsor segments and closing.'}
              </p>
            </div>
          </div>

          <form className="create-form" onSubmit={createProject}>
            <label className="field">
              <span className="field-label">Project name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Start · Segment · Tail greetings 2026"
              />
            </label>
            <label className="field">
              <span className="field-label">Event format</span>
              <select value={formatId} onChange={(event) => setFormatId(event.target.value)}>
                <option value="">Select a format</option>
                {FORMAT_META.map((format) => (
                  <option key={format.id} value={format.id}>
                    {format.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create project'}
            </button>
          </form>

          <div className="format-grid">
            {FORMAT_META.map((format) => (
              <button
                key={format.id}
                type="button"
                className={`format-card${format.id === formatId ? ' selected' : ''}`}
                onClick={() => setFormatId(format.id)}
              >
                <span className="format-swatches">
                  <i style={{ background: format.theme.accent }} />
                  <i style={{ background: format.theme.secondary }} />
                  <i style={{ background: format.theme.background }} />
                </span>
                <strong>{format.name}</strong>
                <span>{format.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="projects-section">
          <div className="section-heading">
            <h2>Projects</h2>
            <button type="button" className="btn ghost small" onClick={refreshProjects}>
              Refresh
            </button>
          </div>

          {error ? <p className="inline-error">{error}</p> : null}
          {loading ? (
            <p className="empty">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="empty">No projects yet. Create your first one above.</p>
          ) : (
            <div className="project-grid">
              {projects.map((project) => {
                const format = getFormatMeta(project.formatId)
                const sponsorCount =
                  project.kind === 'start-segment-tail'
                    ? project.startSegmentTail.sponsors.filter((sponsor) => !sponsor.draft).length
                    : project.sponsors.length
                return (
                  <article key={project.id} className="project-card">
                    <div className="project-card-head">
                      <span
                        className="format-dot"
                        style={{ background: project.theme.accent }}
                      />
                      <span className="format-chip">{format.name}</span>
                    </div>
                    <h3>{project.name}</h3>
                    <p className="project-meta">
                      {sponsorCount} sponsor{sponsorCount === 1 ? '' : 's'} ·{' '}
                      {project.media.length} media
                    </p>
                    <p className="project-meta">Updated {formatDate(project.updatedAt)}</p>
                    <div className="project-actions">
                      <button
                        type="button"
                        className="btn small ghost"
                        onClick={() => goTo(`/publish/${project.id}`)}
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        className="btn small primary"
                        onClick={() => goTo(`/project/${project.id}`)}
                      >
                        Open editor
                      </button>
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => void removeProject(project)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
          </>
        ) : null}
      </main>
    </div>
  )
}
