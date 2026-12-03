import fs from 'node:fs'
import path from 'node:path'

const envPath = path.join(process.cwd(), '.env')

if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath)
  } catch {
    console.warn('[env] Could not load .env file. Continuing with process environment.')
  }
}

const tempDir = path.join(process.cwd(), '.tmp', 'remotion')
fs.mkdirSync(tempDir, { recursive: true })
process.env.TEMP = tempDir
process.env.TMP = tempDir
process.env.TMPDIR = tempDir
