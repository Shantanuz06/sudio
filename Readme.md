# Sudio

Internal mass video production tool. Build one event video from a common opening, a set of
sponsor segments and a common closing, then export either a single combined MP4 or one MP4
per sponsor.

Videos are composed with [Remotion](https://www.remotion.dev/) and rendered on the server.
The editor previews the exact same composition in the browser through `@remotion/player`.

## Features

- Event formats: Birthday, Anniversary, Janmashtami and Custom Event, each with its own
  themed opening, sponsor and closing scenes.
- Per-segment media and timing: video or image background, trim range, fit mode, volume,
  fades and overlays.
- Media library with automatic video, audio and image metadata detection.
- Overlay editor for text, images and sponsor logos.
- Live preview of the combined video or a single sponsor video.
- Combined render and individual per-sponsor render, with progress and download links.
- Project persistence in a local JSON store.

## Requirements

- Node.js 22+
- npm 10+

## Getting started

```bash
npm install
npm run dev
```

- Web app: http://localhost:5173
- API: http://127.0.0.1:3001

Vite proxies `/api`, `/uploads` and `/renders` to the API server, so the editor can preview
uploaded media and rendered output without extra configuration.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the Vite app and the API server together |
| `npm run dev:web` | Run only the Vite app |
| `npm run dev:server` | Run only the API server with watch mode |
| `npm run build` | Type-check and build the web app |
| `npm run typecheck` | Type-check the app and server |
| `npm run lint` | Lint the repository |
| `npm run studio` | Open the Remotion Studio for the video composition |

## Workflow

1. Create a project on the dashboard and pick an event format.
2. Upload opening, closing, sponsor and audio media in the editor's media library.
3. Edit the common opening, the sponsor template and the common closing. Sponsor segments
   can each use their own media, trim range, message and overlays.
4. Preview the combined video or switch the preview to an individual sponsor.
5. Save the project, then render the combined video or all individual sponsor videos.
6. Download the MP4 files from the render panel when the job completes.

## Rendering

Rendering runs in the API process and is sequential: only one job can run at a time, and a
second request while a job is active returns HTTP 409. The first render downloads the
Remotion Chrome Headless Shell (about 130 MB); later renders reuse it.

Generated files are placed under:

```
renders/<projectId>/<jobId>/combined.mp4
renders/<projectId>/<jobId>/sponsor-1-<sponsor-name>.mp4
```

Default output is H.264 MP4 with AAC audio at 1920x1080, 30 fps. Each individual video is
common opening + that sponsor segment + common closing.

## Storage

| Path | Contents |
| --- | --- |
| `data/db.json` | Projects and render job records |
| `uploads/<projectId>/` | Uploaded media files |
| `renders/<projectId>/<jobId>/` | Rendered MP4 files |

`data/`, `uploads/` and `renders/` are ignored by git and created on first server start.

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | API server port |
| `PUBLIC_BASE_URL` | `http://127.0.0.1:<PORT>` | Base URL used to resolve media while rendering |
| `API_PROXY_TARGET` | `http://127.0.0.1:3001` | Vite dev proxy target for the API |

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/projects` | List projects |
| `POST` | `/api/projects` | Create a project (`{ name, formatId }`) |
| `GET` | `/api/projects/:id` | Get a project |
| `PUT` | `/api/projects/:id` | Save a project (`{ project }` or the project itself) |
| `DELETE` | `/api/projects/:id` | Delete a project and its files |
| `POST` | `/api/projects/:id/media` | Upload media as multipart field `file` |
| `POST` | `/api/projects/:id/render` | Start a render (`{ mode: "combined" \| "individual" }`) |
| `GET` | `/api/projects/:id/renders` | List render jobs for a project |
| `GET` | `/api/renders/:jobId` | Get render job status and outputs |

Render job statuses: `queued`, `bundling`, `rendering`, `completed`, `failed`.

Uploads accept MP4, MOV, WebM, MP3, WAV, M4A, PNG, JPEG, WebP and GIF files. Media
metadata (duration, dimensions) is read on the server with `mediabunny`.

## Project structure

```
shared/         Domain types, validation, timeline and format helpers
server/         Express API, JSON store, uploads, metadata and Remotion rendering
src/engine/     Remotion composition and renderers used by preview and export
src/events/     Event format scenes and registry
src/remotion/   Remotion entry point and root composition
src/pages/      Dashboard and editor pages
src/components/ Editor UI (media, segments, overlays, timeline, render panel)
src/app/        API client and hash routing
```
