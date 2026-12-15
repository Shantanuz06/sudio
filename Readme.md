# Sudio

Internal mass video production tool with two workflows:

- **Event videos**: build one video from a common opening, sponsor segments and a common
  closing, then export a combined MP4 or one MP4 per sponsor.
- **Start · Segment · Tail**: cut every sponsor video from one base video with a shared start
  and tail, timed photo cards, shared logo/music and per-sponsor voice. It exports one MP4 per
  active sponsor, named after the sponsor.

Videos are composed with [Remotion](https://www.remotion.dev/) and rendered on the server.
The editor previews the exact same composition in the browser through `@remotion/player`.

## Features

- Event formats: Custom Event, each with its own themed opening, sponsor and closing scenes.
- Start · Segment · Tail format: one base video, shared start/tail, sponsor footage ranges,
  photo cards, name-only cards, draft/plain/mute flags, shared and per-sponsor audio.
- Per-segment media and timing: video or image background, trim range, fit mode, volume,
  fades and overlays.
- Media library with automatic video, audio and image metadata detection.
- Overlay editor for text, images and sponsor logos.
- Live preview of the combined video or a single sponsor video.
- Combined and individual renders for event videos; individual-only renders for
  Start · Segment · Tail.
- Project persistence in a local JSON store.
- Home tabs for **Projects**, **Settings** and **Common Media**.
- Global publish templates and sender numbers with per-project overrides.
- Common media library whose files can be attached (copied) into any project.
- Optional site password gate backed by `MASTER_PASSWORD` and a hashed setting.
- Publisher page with a **Content** list of rendered videos, including thumbnails, duration,
  file size, send status and a **Compress videos** action that replaces large renders with
  WhatsApp-sized versions.
- Per-project contact list with manual entry and Excel/CSV import matched to rendered videos
  by row order or optional name, plus background publish jobs with live progress, retries and cancel.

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

### Event videos

1. Create a project on the dashboard and pick an event format.
2. Upload opening, closing, sponsor and audio media in the editor's media library, or import a
   video from a YouTube/Shorts or direct video URL.
3. Edit the common opening, the sponsor template and the common closing. Sponsor segments
   can each use their own media, trim range, message and overlays.
4. Preview the combined video or switch the preview to an individual sponsor.
5. Save the project, then render the combined video or all individual sponsor videos.
6. Download the MP4 files from the render panel when the job completes.

### Start · Segment · Tail

1. Create a **Start · Segment · Tail** project and upload the base video, logo, card
   background, music, photos and optional voice.
2. Choose the base video and set the shared start and tail using seconds or `m:ss`.
3. Add sponsors. Each active sponsor gets a base-video range and can add photo cards.
4. Photo cards can use a photo plus a name, or a name-only card. Set card ranges inside the
   sponsor's video range.
5. Use **Draft** to skip a sponsor, **Plain footage** to ignore its cards, and **Mute base
   video audio** to keep only music and voice.
6. Preview one active sponsor, then render. Start · Segment · Tail always renders individual
   sponsor videos; there is no combined output.
7. Download the MP4s. Output files are numbered in sponsor order: `1.mp4`, `2.mp4`, and so
   on. Sponsor names are optional labels used in the Publisher.

### Publishing

1. Open **Publisher** from a project.
2. Pick a completed render from the list. Use **Compress videos** to replace large renders with
   WhatsApp-sized versions under 16 MB; sends do this automatically.
3. Enter a mobile number inline. Valid numbers save automatically and update the saved/matched
   counts; **Send** sends that video immediately and also saves the number first.
4. Use **Save numbers** to save any remaining unsaved numbers immediately, then **Send saved**
   when ready. You can also download the Excel template (video numbers and optional names are
   pre-filled), fill in the phone numbers, and import it. Rows match rendered videos in order;
   the `name` column is optional, and a matching name is used as a fallback.
5. Review the import preview, then **Send saved** starts a background publish job for the saved
   numbers matched to this render. Progress is polled in the page, and the job can be cancelled
   or its failed sends retried.
6. Choose a template and sender number under **Publish settings**. Each project can override
   the global settings from the **Settings** tab; the API key still comes from `.env`.
7. **Compress videos** or a send replaces the original render with a WhatsApp-sized file. Files
   already within `WHATSAPP_MAX_BYTES` (16 MB by default) are left unchanged; larger files are
   re-encoded to H.264/AAC with lower bitrate and resolution until they fit, and the original
   large file is removed. The Publisher list shows the new size and a download link, and the same
   compressed file is uploaded to WhatsApp.

## Rendering

Rendering runs in the API process and is sequential: only one job can run at a time, and a
second request while a job is active returns HTTP 409. The first render downloads the
Remotion Chrome Headless Shell (about 130 MB); later renders reuse it.

Generated files are placed under:

```
renders/<projectId>/<jobId>/combined.mp4
renders/<projectId>/<jobId>/sponsor-1-<sponsor-name>.mp4
renders/<projectId>/<jobId>/<sponsor-name>.mp4
```

Output is H.264 MP4 with AAC audio at 30 fps. The canvas uses the uploaded source
video's native width and height, so portrait videos stay portrait and landscape videos
stay landscape without upscaling or cropping to a fixed 16:9 frame. If no source video is
available, the project's saved dimensions are used (1920x1080 by default).

- Event individual videos: common opening + that sponsor segment + common closing. The
  sponsor's source video defines the canvas, falling back to the opening or closing video.
- Event combined video: the first source video in timeline order defines the canvas.
- Start · Segment · Tail videos: shared start + that sponsor's footage/cards + shared tail.
  The base video defines the canvas. Draft sponsors are skipped, and combined mode is rejected.

## Storage

| Path | Contents |
| --- | --- |
| `data/db.json` | Projects, render jobs, publish records, contacts, publish jobs, publish settings, app settings and common media |
| `uploads/<projectId>/` | Uploaded and attached project media files |
| `uploads/common/` | Reusable common media files |
| `renders/<projectId>/<jobId>/` | Rendered MP4 files and generated thumbnails |

`data/`, `uploads/` and `renders/` are ignored by git and created on first server start.

Projects use schema version 2. Older version-1 projects are migrated on read as `kind:
"segments"`. Start · Segment · Tail projects use `kind: "start-segment-tail"` and store an
embedded `startSegmentTail` config with the base video, shared ranges, shared assets and
sponsors. Old `deepdaan` projects are migrated on read. Times are stored in frames; the
editor accepts seconds or `m:ss`.

## Configuration

Copy `.env.example` to `.env` and fill in the values. `.env` is ignored by git; only
`.env.example` is committed.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | API server port |
| `PUBLIC_BASE_URL` | `http://127.0.0.1:<PORT>` | Base URL used to resolve media while rendering |
| `MASTER_PASSWORD` | *(empty)* | Master password for the site gate; also enables recovery when the saved site password is lost |
| `SESSION_SECRET` | *(MASTER_PASSWORD or local fallback)* | Secret used to sign the `sudio_session` cookie; set a long random value in production |
| `MEDIA_ACCESS_TOKEN` | *(derived)* | Optional token for session-less media access while rendering; derived from `SESSION_SECRET` when empty |
| `API_PROXY_TARGET` | `http://127.0.0.1:3001` | Vite dev proxy target for the API |
| `DOUBLETICK_API_BASE_URL` | `https://public.doubletick.io` | DoubleTick public API base URL |
| `DOUBLETICK_API_KEY` | *(empty)* | DoubleTick public API key used to send WhatsApp template messages |
| `DOUBLETICK_FROM` | *(empty)* | Fallback WhatsApp sender number when no sender is selected |
| `DOUBLETICK_TEMPLATE_LANGUAGE` | `en` | Fallback template language when no template is configured |
| `WHATSAPP_MAX_BYTES` | `16777216` | Maximum WhatsApp media size for template sends |
| `FFMPEG_PATH` | *(auto)* | Path to the ffmpeg binary used for rendering and WhatsApp media compression |
| `DEFAULT_COUNTRY_CODE` | `91` | Country code added to 10-digit phone numbers imported without `+` |
| `RENDER_CONCURRENCY` | *(auto)* | Remotion browser concurrency; empty uses `min(8, CPUs / 2)` |
| `RENDER_X264_PRESET` | `veryfast` | x264 preset for rendered videos |
| `RENDER_CRF` | `20` | x264 constant rate factor (lower is higher quality/larger files) |
| `RENDER_AUDIO_BITRATE` | `192k` | AAC audio bitrate for final rendered videos |
| `RENDER_JPEG_QUALITY` | `90` | JPEG quality for intermediate rendered frames |
| `RENDER_OFFTHREAD_VIDEO_THREADS` | `4` | Threads used for decoding source videos during rendering |

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/auth/status` | Current auth status (`{ required, authenticated }`) |
| `POST` | `/api/auth/login` | Log in with the site password (`{ password }`) |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/settings` | Get global settings with secret fields masked |
| `PUT` | `/api/settings` | Save global settings, templates, sender numbers and site password |
| `GET` | `/api/common-media` | List common media |
| `POST` | `/api/common-media` | Upload common media as multipart field `file` |
| `POST` | `/api/common-media/import` | Import common media from a URL (`{ url }`) |
| `DELETE` | `/api/common-media/:id` | Delete a common media item and its file |
| `POST` | `/api/common-media/:id/attach` | Copy common media into a project (`{ projectId }`) |
| `GET` | `/api/projects` | List projects |
| `POST` | `/api/projects` | Create a project (`{ name, formatId }`) |
| `GET` | `/api/projects/:id` | Get a project |
| `PUT` | `/api/projects/:id` | Save a project (`{ project }` or the project itself) |
| `DELETE` | `/api/projects/:id` | Delete a project and its files |
| `POST` | `/api/projects/:id/media` | Upload media as multipart field `file` |
| `POST` | `/api/projects/:id/media/import` | Import a video from a URL (`{ url }`) |
| `POST` | `/api/projects/:id/render` | Start a render (`{ mode: "combined" \| "individual" }`); Start · Segment · Tail accepts `individual` only |
| `GET` | `/api/projects/:id/renders` | List render jobs for a project |
| `GET` | `/api/projects/:id/publishes` | List publish records for a project |
| `POST` | `/api/projects/:id/publish` | Send videos through DoubleTick (`{ jobId, from, templateName, language, messages }`) |
| `GET` | `/api/projects/:id/contacts` | List contacts |
| `POST` | `/api/projects/:id/contacts` | Add a contact (`{ name, phone, body?, fileName? }`) |
| `POST` | `/api/projects/:id/contacts/bulk` | Upsert several contacts (`{ contacts: [{ name?, phone, body?, fileName? }] }`) |
| `PUT` | `/api/projects/:id/contacts/:contactId` | Update a contact |
| `DELETE` | `/api/projects/:id/contacts/:contactId` | Delete a contact |
| `DELETE` | `/api/projects/:id/contacts` | Clear all contacts for a project |
| `POST` | `/api/projects/:id/contacts/import` | Import `.xlsx`/`.csv` (multipart `file`); add `?preview=1` for a preview |
| `GET` | `/api/projects/:id/contacts/template` | Download an `.xlsx` import template; add `?jobId=` to pre-fill video numbers and optional names |
| `GET` | `/api/projects/:id/publish-settings` | Get merged publish settings (template, sender, language, body) |
| `PUT` | `/api/projects/:id/publish-settings` | Save publish settings (`{ templateId, senderId, templateName, language, body }`) |
| `GET` | `/api/projects/:id/publish-jobs` | List publish jobs |
| `POST` | `/api/projects/:id/publish-jobs` | Start a background publish job (`{ renderJobId, templateId?, senderId?, templateName?, language?, body?, contactIds? }`) |
| `GET` | `/api/projects/:id/publish-jobs/:jobId` | Get publish job progress |
| `POST` | `/api/projects/:id/publish-jobs/:jobId/retry-failed` | Retry failed items |
| `POST` | `/api/projects/:id/publish-jobs/:jobId/cancel` | Cancel a running job |
| `GET` | `/api/renders/:jobId` | Get render job status and outputs |
| `GET` | `/api/renders/:jobId/thumb/:fileName` | JPEG thumbnail for a rendered video |

Render job statuses: `queued`, `bundling`, `rendering`, `completed`, `failed`.
Publish job statuses: `queued`, `running`, `completed`, `failed`, `cancelled`; items are
`sent`, `failed` or `skipped`.

Uploads accept MP4, MOV, WebM, MP3, WAV, M4A, PNG, JPEG, WebP and GIF files. Media
metadata (duration, dimensions and audio-track presence) is read on the server with
`mediabunny`.

Video URLs are imported with the bundled `yt-dlp` binary (`youtube-dl-exec`). YouTube,
Shorts and direct video links are supported, with a 1 GB download cap. The server prefers
H.264 MP4, merges audio and video into one file, and removes temporary download files.
Private, age-restricted or region-blocked videos may fail without authentication.

## Project structure

```
shared/         Domain types, validation, timelines, formats and Start · Segment · Tail helpers
server/         Express API, JSON store, auth, uploads, metadata and Remotion rendering
src/engine/     Remotion composition, segment renderers and Start · Segment · Tail scenes
src/events/     Event format scenes and registry
src/remotion/   Remotion entry point and root composition
src/pages/      Login, dashboard, editor and publisher pages
src/components/ Editor UI (media, segments, overlays, timeline, render panel)
src/components/dashboard/ Settings and common media panels
src/components/start-segment-tail/ Setup, sponsor, card and media-picker controls
src/app/        API client and hash routing
```
