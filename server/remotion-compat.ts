import fs from 'node:fs'
import path from 'node:path'

type Patch = {
  file: string
  find: string
  replace: string
}

const distDir = path.join(process.cwd(), 'node_modules', '@remotion', 'renderer', 'dist')
const mkdir = 'require("node:fs").mkdirSync(require("node:path").dirname(outName), { recursive: true });'
const silentSignature =
  'const createSilentAudio = async ({ outName, indent, logLevel, binariesDirectory, cancelSignal, chunkLengthInSeconds, sampleRate, }) => {'

const patches: Patch[] = [
  {
    file: 'preprocess-audio-track.js',
    find: '    const task = (0, call_ffmpeg_1.callFf)({',
    replace: `    ${mkdir}\n    const task = (0, call_ffmpeg_1.callFf)({`,
  },
  {
    file: 'merge-audio-track.js',
    find: '        const task = (0, call_ffmpeg_1.callFf)({',
    replace: `        ${mkdir}\n        const task = (0, call_ffmpeg_1.callFf)({`,
  },
  {
    file: 'compress-audio.js',
    find: "    if (audioCodec === 'pcm-16') {",
    replace: `    ${mkdir}\n    if (audioCodec === 'pcm-16') {`,
  },
  {
    file: 'create-silent-audio.js',
    find: silentSignature,
    replace: `${silentSignature}\n    ${mkdir}`,
  },
]

for (const patch of patches) {
  try {
    const target = path.join(distDir, patch.file)
    const source = fs.readFileSync(target, 'utf8')
    if (source.includes(patch.replace)) {
      continue
    }
    if (!source.includes(patch.find)) {
      continue
    }
    fs.writeFileSync(target, source.replace(patch.find, patch.replace))
  } catch {
    continue
  }
}
