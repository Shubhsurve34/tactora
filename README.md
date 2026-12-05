# Tactora

A tactics board for football, futsal, 7-a-side, cricket, basketball, hockey, handball, volleyball and kabaddi that does more than arrows. Build a move step by step and play it back, read the shape of both teams in metres, and see who owns the space, all live as you drag players.

A [ShubhTechIN](https://shubham-portfolio-mu-puce.vercel.app) project, built with Next.js, React and SVG. Live at https://tactora-gray.vercel.app

## What it does

**Animated moves**
- Up to 12 steps per move. Add a step, drag players to where they go next, and Tactora animates between steps with easing.
- Faded rings and dotted arrows show where each player came from in the previous step.
- Play, pause, loop, 0.5× to 2× speed.
- A caption on every step, shown as the move plays, in presentation mode and burned into images and videos.
- Save the move as a smooth 30 fps MP4, encoded in the browser with WebCodecs (real-time recording as a fallback): landscape, or vertical 9:16 for Reels, Shorts and WhatsApp Status.

**Present**
- Full-screen team-talk view: one step per slide with its caption, players gliding to the next step. Arrow keys or Space to move on, Esc to finish.

**Moves library**
- Ready-made moves to open and edit: overlapping full-back, gegenpress trap, third-man run, short corner routine.

**Space control**
- A live Voronoi map of who reaches each patch of grass first, with each team's share of the pitch and of the third it attacks.

**Auto analysis** (all in metres on a 105 × 68 pitch)
- Defensive line height, team width and length, block area.
- Back, midfield and front lines found from the gaps in depth, with the distance between them drawn on the pitch.
- Live offside line for the team on the ball (second-last defender or the ball, never inside the attackers' half), with offside players flagged.

**Notes and pitch views**
- Text notes anywhere on the grass ("Overload here", "Trigger the press"), one set per step, like runs and passes. Drag to move, erase to remove.
- Full pitch, attacking half or final third. Zoomed views show your team attacking up the screen, so set pieces and box moves fill the frame, in images, videos, reels and Present too.

**Pressing and zones**
- Press and space zones, marking links between players.
- Cover shadows: the passing angles each defender blocks from the ball.
- Passing lanes from the ball carrier, open or cut out.

**Sharing**
- The whole board (every step, zone, mark and overlay) is packed, deflated and put in the URL hash. Nothing is stored on a server.
- Boards autosave on the device. PNG export with a caption strip.
- Shared links show a preview card (image, title and description) on WhatsApp, LinkedIn, X and others.

**Install as an app**
- Tactora is a PWA: install it from the browser ("Install app" in the header, or Add to Home Screen on iPhone) for its own icon and window.
- A service worker caches the app, so the board opens and works offline.

## Keyboard

`V` move · `R` run · `P` pass · `Z` press zone · `S` space zone · `M` mark · `E` erase · `Space` play/pause · `←` `→` steps · `N` new step · `Ctrl/Cmd+Z` undo · `Esc` deselect

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # board model, share links and analysis
npm run lint
```

No environment variables are needed.

## Code map

- `lib/board.ts`: board model, formations, steps, interpolation, share-link encoding (v2, still opens v1 links)
- `lib/analysis.ts`: space control, team shape, offside, possession, cover shadows, passing lanes
- `lib/export.ts`: PNG, video and 9:16 reel export, captions, playback timing
- `lib/library.ts`: the ready-made moves
- `components/Presenter.tsx`: full-screen presentation mode
- `components/Pitch.tsx`: the SVG pitch and every overlay
- `components/TacticsBoard.tsx`: state, tools, timeline, panels
- `components/AppShell.tsx`: service worker registration and the Install app button
- `lib/site.ts`: site URL, owner, contact email and legal links in one place
- `app/privacy`, `app/terms`, `app/refunds`, `app/contact`: legal and contact pages (shared frame in `components/LegalPage.tsx`); `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx`
- `app/opengraph-image.tsx`: the link preview image; `app/manifest.ts` and `public/sw.js`: installable, offline app
