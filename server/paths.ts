import fs from 'node:fs'
import path from 'node:path'

export const ROOT_DIR = process.cwd()
export const DATA_DIR = path.join(ROOT_DIR, 'data')
export const UPLOAD_DIR = path.join(ROOT_DIR, 'uploads')
export const COMMON_MEDIA_NAMESPACE = 'common'
export const COMMON_MEDIA_DIR = path.join(UPLOAD_DIR, COMMON_MEDIA_NAMESPACE)
export const RENDER_DIR = path.join(ROOT_DIR, 'renders')
export const DB_FILE = path.join(DATA_DIR, 'db.json')
export const REMOTION_ENTRY = path.join(ROOT_DIR, 'src', 'remotion', 'index.ts')

export const PORT = Number(process.env.PORT ?? 3001)
export const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL ?? `http://127.0.0.1:${PORT}`).replace(
  /\/$/,
  '',
)

export function ensureRuntimeDirs(): void {
  for (const dir of [DATA_DIR, UPLOAD_DIR, COMMON_MEDIA_DIR, RENDER_DIR]) {
    fs.mkdirSync(dir, { recursive: true })
  }
}
