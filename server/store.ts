import fs from 'node:fs'
import { nowIso, type Project } from '../shared/project'
import type { RenderJob } from '../shared/jobs'
import { DB_FILE, DATA_DIR } from './paths'

interface Database {
  projects: Record<string, Project>
  jobs: Record<string, RenderJob>
}

let cache: Database | null = null

const emptyDatabase = (): Database => ({ projects: {}, jobs: {} })

function readDatabase(): Database {
  if (cache) {
    return cache
  }
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(DB_FILE)) {
    cache = emptyDatabase()
    return cache
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8')
  const parsed = JSON.parse(raw) as Partial<Database>
  cache = {
    projects: parsed.projects ?? {},
    jobs: parsed.jobs ?? {},
  }
  return cache
}

function writeDatabase(database: Database): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tempFile = `${DB_FILE}.tmp`
  fs.writeFileSync(tempFile, JSON.stringify(database, null, 2), 'utf8')
  fs.renameSync(tempFile, DB_FILE)
  cache = database
}

export function listProjects(): Project[] {
  return Object.values(readDatabase().projects).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export function getProject(id: string): Project | undefined {
  return readDatabase().projects[id]
}

export function saveProject(project: Project): Project {
  const database = readDatabase()
  const saved: Project = { ...project, updatedAt: nowIso() }
  database.projects[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function deleteProject(id: string): boolean {
  const database = readDatabase()
  if (!database.projects[id]) {
    return false
  }
  delete database.projects[id]
  for (const [jobId, job] of Object.entries(database.jobs)) {
    if (job.projectId === id) {
      delete database.jobs[jobId]
    }
  }
  writeDatabase(database)
  return true
}

export function saveJob(job: RenderJob): RenderJob {
  const database = readDatabase()
  const saved: RenderJob = { ...job, updatedAt: nowIso() }
  database.jobs[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function getJob(id: string): RenderJob | undefined {
  return readDatabase().jobs[id]
}

export function listJobsByProject(projectId: string): RenderJob[] {
  return Object.values(readDatabase().jobs)
    .filter((job) => job.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
