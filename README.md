# Ethereal Content Studio

A one-click content generator for Ethereal Rejuvenation Clinic. Choose **Post**, **Carousel** or **Video**, press **Generate**, and get a few on-brand options, each with a ready-to-paste caption and a download button.

Built with React, Tailwind CSS and Vite, so existing React components can be dropped into `src/components/`.

## How it keeps posts from looking AI-generated

1. **The AI never writes text.** Image and video models only make the background photo or clip. Every word is layered on top by the app in the brand fonts, so there is no garbled lettering.
2. **One type system, one palette.** Colors come from the logo (blush, muted gold, espresso, cream) and live in `src/index.css`. Headlines are Cormorant Garamond, body text is Jost. Change them once and every template follows.
3. **Three post layouts only** (editorial, split, arch), plus fixed carousel and reel layouts. Variety without clutter.
4. **Photo prompts ask for a real shoot**: 35mm film look, window light, unretouched skin texture, empty space for text, no text in frame (`src/brand/brand.js`). FLUX Ultra runs in "raw" mode, which is far less glossy.
5. **Light film grain** over every photo takes off the plastic sheen.

## Setup

```bash
npm install
```

```bash
cp .env.example .env
```

Put your fal.ai key in `.env` as `FAL_KEY=...`, then:

```bash
npm run dev
```

Open http://localhost:5173. Without a key the app runs in preview mode: layouts, captions and downloads all work, with a brand gradient in place of photos.

## What one key buys

The app uses [fal.ai](https://fal.ai), which serves many image and video models behind one key and one bill. Defaults (change in `.env`):

| Use | Model | Why |
|---|---|---|
| Photos | `fal-ai/flux-pro/v1.1-ultra` (raw mode) | Most natural-looking skin and light |
| Video | `fal-ai/kling-video/v2.5-turbo/pro/image-to-video` | Good realism for the price; animates the photo so the clip matches it |

Prices change often. Check https://fal.ai/pricing before budgeting. For video, the "AI motion video" checkbox can be turned off to make a slow-zoom reel from the photo, which costs only the photo.

## Files that matter

| File | What it holds |
|---|---|
| `src/content/ideas.js` | The content library: customer wants, hooks, headlines, carousel slides, captions, photo and motion prompts |
| `docs/CONTENT_IDEAS.md` | Readable copy of the library (`npm run ideas:md` rebuilds it) |
| `src/brand/brand.js` | Brand details, output sizes, photo and motion style prompts |
| `src/index.css` | Color and font tokens |
| `src/components/templates/` | Post, carousel slide and reel text layouts |
| `server/index.js` | Keeps the API key off the browser and talks to fal.ai |

## Deploying

`npm run build` then `npm start` serves the app and API together on one port. Any Node host works (Render, Railway, Fly.io). Set `FAL_KEY` in the host's environment settings, never in the code.

Videos are exported in the browser. Chrome gives MP4; some other browsers give WebM.
