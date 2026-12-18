# textTube — YouTube Transcript Worker

This Cloudflare Worker provides a small server-side endpoint for retrieving captions that YouTube exposes for a public video. It does not download video or audio.

## Deploy

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Choose **Create → Worker → Deploy**.
3. Open **Edit code**, replace the sample code with the contents of `cloudflare-worker.js`.
4. Select **Deploy** and copy the Worker URL, for example `https://texttube-transcript.<your-subdomain>.workers.dev`.
5. Open `assets/js/app.js` in this repository and replace `PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE` with that URL (without a trailing slash).
6. Commit the change. GitHub Pages will publish the update.

## Endpoint

`GET /transcript?videoId=YOUTUBE_VIDEO_ID&lang=en`

Example:
`https://YOUR-WORKER.workers.dev/transcript?videoId=dQw4w9WgXcQ&lang=en`

## Important limitations

- Works only when YouTube exposes captions for the video and allows the request.
- Private, age-restricted, members-only, live, or caption-disabled videos may fail.
- This uses YouTube's web player response and caption endpoints, which are undocumented and can change without notice. It is not an official YouTube Data API.
- Use only for videos you are allowed to access. Respect YouTube's Terms of Service, copyright, and applicable laws.
- Cloudflare's free plan has usage limits and may change. Check your account's current limits.
- This service retrieves captions only. It does not yet perform AI summaries, translation, speech recognition, or media uploads.
