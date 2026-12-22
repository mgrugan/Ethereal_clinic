# Ethereal Content Studio

A one-click content generator for Ethereal Rejuvenation Clinic. Choose **Post**, **Carousel** or **Video**, press **Generate**, and get a few on-brand options, each with a ready-to-paste caption and a download button.

Built with React, Tailwind CSS and Vite, so existing React components can be dropped into `src/components/`.

## How it keeps posts from looking AI-generated

1. **The AI never writes text.** Image and video models only make the background photo or clip. Every word is layered on top by the app in the brand fonts, so there is no garbled lettering.
2. **One type system, one palette.** Colors come from the logo (blush, muted gold, espresso, cream) and live in `src/index.css`. Headlines are Seravek (Nunito Sans off Apple devices), everything else is Baskerville. Change them once and every template follows.
3. **Three post layouts only** (editorial, split, arch), plus fixed carousel and reel layouts. Variety without clutter.
4. **Photo prompts ask for a real shoot**: 35mm film look, window light, unretouched skin texture, empty space for text, no text in frame (`src/brand/brand.js`). FLUX Ultra runs in "raw" mode, which is far less glossy.
5. **Light film grain** over every photo takes off the plastic sheen.

## Brand fonts

Headlines use Seravek and everything else uses Baskerville. Seravek is an Apple system font and can't be bundled on a website, so Macs and iPhones use their own copy and other devices get Nunito Sans, a free look-alike. Baskerville uses the Apple copy where there is one, otherwise the bundled Libre Baskerville. Posts exported on an iPhone or Mac will show Seravek; posts exported elsewhere will show Nunito Sans.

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

| Use | Model | List price |
|---|---|---|
| Photos | `fal-ai/flux-pro/v1.1-ultra` (raw mode) | $0.06 per image |
| Video | `fal-ai/kling-video/v2.5-turbo/pro/image-to-video` | $0.35 per 5 second clip |
| Carousel panorama | `fal-ai/bytedance/seedream/v4/text-to-image` | $0.03 per image |
| Subject cutout | `fal-ai/bria/background/remove` | $0.018 per image |

Prices change often. Check https://fal.ai/pricing and update `IMAGE_COST`, `VIDEO_CLIP_COST`, `PANORAMA_COST` and `CUTOUT_COST` in `.env` if they move.

**Cost per option**

| Format | What it makes | Cost |
|---|---|---|
| Post | 1 photo, plus a cutout for the layered layouts | $0.078 (arch layout $0.06) |
| Carousel | 1 panorama for all slides, plus a cutout for the cover | $0.048 |
| Reel, AI motion | 1 photo + 1 clip per 5 seconds | $0.41 per 5 s, so $1.64 for 20 s |
| Reel, photo zoom | 1 photo per 5 seconds | $0.06 per 5 s, so $0.24 for 20 s |

Each Generate click makes 1 to 4 options. If a click would go over the monthly cap, the app says so and won't start.

## Layered designs

Posts and carousel covers set a huge word (GLOW, RENEW, SCULPT...) behind the person, like a magazine cover. The server cuts the subject out of the photo, and the design stacks photo, word, then the cut-out subject on top. The word for each service is in `src/content/ideas.js` (`DISPLAY_WORD`). The carousel cover has one thin arrow at the top right instead of the word "Swipe". Where the person covers the big word, a thin outline of the word is drawn over them so it still reads. If a photo comes out too close (the person covers more than about 55% of the frame), the post shows it at 75% size over a soft blurred copy of itself.

## Library

Generating runs on the server, not in the browser, so it finishes even if the page is closed or the phone locks. Every result is saved to the Library (the fourth card): photos and clips on disk next to `USAGE_FILE` (`/var/data/library` on Render), with the headline, caption and any text edits. Downloads are made from the library copy, so nothing has to be paid for twice. The newest 40 are kept (`LIBRARY_MAX`); older ones are removed to keep the 1 GB disk from filling.

## Seamless carousels

A carousel is one photo, generated at the width of every slide together (for 5 slides, 5400 x 1350), then cut into 1080 x 1350 slides on download. Swiping moves through one continuous scene. The person stands at the far left for the cover, and the room carries on to the right. The shading behind the text also runs across the cuts. The layout is in `src/components/templates/SlideTemplate.jsx` and the photo prompt is `panoramaPrompt` in `src/brand/brand.js`.

## Real products, testimonials and results

- **Epionce products.** The 12 products from the clinic's shop are in `public/products` (the shop's own photos, background and award badges removed) and `src/content/products.js`. When an idea features a product, its photo goes to the image model as a reference (Seedream 4 edit, $0.03 an image), so the bottle, tube or jar in the picture is the real one with its label.
- **Ideas from the clinic's site.** `src/content/ideas.js` is written from etherealrejuvenation.com: HydraFacial tiers, Botox timing, Juvéderm areas, the ICON laser, SculpSure, TempSure, the Epionce routine, Dr. Bhogal, the two locations. Facts are the clinic's own wording. Re-check them before posting.
- **Client testimonials** (Focus: Client testimonials). The real reviews from the site, word for word, in `src/content/testimonials.js`. Posts and carousels, ready at once, no cost. Ask the client's OK before posting a review.
- **Before & after** (Focus: Before & after). The clinic's own result photos, cropped out of the site's result slides into `public/results`, with the clinic's captions in `src/content/results.js`. Posts and carousels, ready at once, no cost.
- **Text placement.** After each photo is made, the server looks at it (and at the cut-out person) and picks the calmest corner for the text, top or bottom, left or right, and whether the text should be dark or light there. The big word goes first, in the top or bottom band that the person covers least (usually behind the head), so it layers behind them. The headline takes the calmest corner on the other half. Headline text is white over a soft dark fade. When the big word sits at the top, it slides down so the top of the person's head overlaps the lower part of the letters. The word's color is read from the background behind it, not the person. The see-through outline is a last resort, only used when the person hides the first or last letters of the word, or most of it.
- **Colors.** The clinic's own palette from their site and logo: peach `#FCD1BF`, copper `#CC7947`, deep brown and white.

## Carousel cover

The first slide's person comes from FLUX 1.1 Pro Ultra, the most realistic people. It's framed one of two ways, picked at random: from a few steps back (waist-up, so the big word sits behind the person) or a close portrait with empty wall above the head (so the word sits just above the head, with the head overlapping the bottom of the letters). Seedream 4 edit then fills in the rest of a wide canvas that has the cover on its left (the cover's person is never repeated). If FLUX refuses the cover (it returns a black photo), it tries once more, then falls back to making the whole panorama with Seedream. The FLUX photo is laid back over the first slide, fading into the panorama over its last 180 px. A carousel costs about $0.06 (cover) + $0.03 (panorama) + $0.018 (cutout).

## Reels: one scene, one camera move

A reel is one scene filmed in one unbroken camera move, like a gimbal shot through a real room. There are no cuts and no morphing from one scene into another.

- **The scene** is the idea's solution shot (the treatment, or the real Epionce product), made as one wide photo with room around the subject. Plans are in `src/content/stories.js`.
- **The camera** does big 3D moves: a 180 degree orbit around the subject while pushing in; longer reels swoop down to the hands and product, and 20 s reels crane up and pull back to reveal the room. The camera direction comes first in each prompt, and `VIDEO_CFG` (default 0.7) sets how strictly Kling follows it. The clip is made in parts of 10 or 5 seconds (5 s: one part; 10 s: one; 15 s: 10 + 5; 20 s: 10 + 10). Each part starts on the exact last frame of the part before (the server pulls that frame out with ffmpeg), so the move continues with no seam. Parts are made one after another, so a 20 s reel takes a few minutes.
- **The story** is told by the text: hook, problem, solution, result lines in the upper third, words easing in one by one, then fading before the next line. Reels of 10 s and longer end on a booking card with both phone numbers.
- **Start from a photo** (off by default). Off, Kling's text-to-video model makes the scene itself from the description (no photo cost), and later parts still continue from its last frame. On, a photo is made first (with the real product photo as reference for product ideas) and Kling animates it. Text-to-video has no reference image, so a product's label may not come out exact.
- **Photo-motion reels** (AI motion off) use the same single photo with a slow continuous push.
- **Preview and download match.** Both are drawn by `src/lib/reel.js` on a canvas. Clips are preloaded, so there's no blank frame between parts. The download records in real time and pauses if the tab is hidden, so switching tabs doesn't cut it short.

Each idea also has its own few big words (`words`) for posts and carousels, and the app skips ones used recently.

## Reel length

Every reel is 15 seconds: AI motion video started from a photo, filmed as one 10 second part and one 5 second part. Cost is one photo plus $1.05 of video (Kling at $0.35 per 5 seconds).

## Monthly spending cap

The server keeps a running total for the month and refuses any request that would take it past `BUDGET_USD` (default $50). Nothing is sent to fal.ai once the cap is reached, failed requests are refunded, and the total resets on the 1st (UTC). The header shows what has been used, and Generate is disabled when an estimate would not fit in what is left.

The total is stored in `USAGE_FILE` (default `data/usage.json`). On a host, put that file on a persistent disk. Otherwise it resets on every redeploy and the cap can be exceeded. As a second safety net, also set a limit or low balance in your fal.ai account.

## Files that matter

| File | What it holds |
|---|---|
| `src/content/ideas.js` | The content library: customer wants, hooks, headlines, carousel slides, captions, photo and motion prompts |
| `docs/CONTENT_IDEAS.md` | Readable copy of the library (`npm run ideas:md` rebuilds it) |
| `src/brand/brand.js` | Brand details, output sizes, photo and motion style prompts |
| `src/index.css` | Color and font tokens |
| `src/components/templates/` | Post and carousel slide layouts |
| `src/lib/reel.js` | Reel playback, text animation and recording |
| `server/index.js` | Keeps the API key off the browser and talks to fal.ai |

## Keeping the API key safe

- **The key never goes in the repo.** It lives only in `.env` on your own machine (which git ignores) and in your host's environment settings. `.env.example` is the template and stays blank.
- **The key never reaches the browser.** Only `server/index.js` reads `FAL_KEY`. The build refuses to run if anything named `VITE_*` looks like a secret, because those values are copied into the public site.
- **The GitHub Pages preview has no key at all.** It is a static build with no server, so there is nothing there to steal.
- **Set `APP_PASSWORD` on the host.** Without it, anyone who finds the app's URL can generate on your account even without seeing the key. With it, every paid request needs the password, and 10 wrong guesses from one address locks that address out for 15 minutes.
- **If the key is ever exposed,** revoke it in the fal.ai dashboard, create a new one, and update the host's environment setting.

## Deploying on Render

`render.yaml` sets up everything except the two secrets.

1. In Render: **New > Blueprint**, connect GitHub, pick this repo.
2. When asked, enter `FAL_KEY` (your fal.ai key) and `APP_PASSWORD` (the password she will type).
3. Create. Render builds with `npm ci && npm run build`, starts with `npm start`, and mounts a 1 GB disk at `/var/data` for the monthly spend total and the library.

Cost on Render: the cheapest paid instance ($7/month) plus the disk ($0.25 per GB per month). The free instance can't keep a disk, so the $50 cap would reset whenever it restarts.

Do not set `NODE_ENV` in Render's settings: the build needs the dev tools, and `npm start` sets production mode itself.

Videos are exported in the browser. Chrome gives MP4; some other browsers give WebM.
