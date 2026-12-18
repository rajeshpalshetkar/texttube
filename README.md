# textTube

Responsive, mobile-first video-to-text and summary web app.

## Stack
- HTML, CSS, vanilla JavaScript
- Bootstrap 5
- GitHub Pages hosting
- PWA-ready manifest and basic offline shell

## Run locally
Open index.html in a browser or serve this repository with any static web server.

## Enable GitHub Pages
1. Open repository Settings → Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select branch main and folder / (root), then Save.
4. Wait for the Pages deployment to finish.

## Current release
This commit provides responsive UI and front-end interactions: source tabs, YouTube URL validation and embed preview, local file selection, language and summary-style selectors, sample result tabs, copy and TXT export.

**Live transcription and AI summarization are not implemented yet.** GitHub Pages is static hosting and cannot securely run media processing or keep private API keys. A backend or browser-side open-source processing workflow is required. Do not put secret API keys in this repository. YouTube captions and third-party media access may be restricted by platform permissions and terms.

## Planned next steps
- Backend API for authorized caption retrieval and speech-to-text
- Audio/video processing with file-size and duration limits
- AI summary, translation, key points and Q&A
- PDF export and privacy-aware temporary file handling
- Rate limits and abuse protection


## YouTube transcript feature
A Cloudflare Worker endpoint is included in `cloudflare-worker.js`. Follow [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) to deploy it, then set the Worker URL in `assets/js/app.js`. Transcript retrieval works only for public videos with captions that YouTube exposes. The endpoint is not an official YouTube API and may stop working if YouTube changes its undocumented player interface.
