# Krishna Soni · Portfolio handoff

Updated 12 December 2026. Read this document and [AGENTS.md](AGENTS.md) before editing. The source of truth is [krishna3251/porfolio-test-33](https://github.com/krishna3251/porfolio-test-33) on `main`. This handoff covers the GitHub redesign. Production status is unverified.

## Start here

Krishna is a BCA graduate in Hyderabad looking for AI application engineering roles. A visitor should be able to try a bot interaction in the first scroll. Thumbnail clients still have the gallery and a commission link in the footer. Preserve the Krishna illustration, the original large pointer reveal and the existing artwork unless the owner asks to change them.

The [original snapshot](https://github.com/krishna3251/porfolio-test-33/tree/1abd211d41ea242694f590d13cf7d64b17538729) is the comparison point. The [work plan](https://github.com/krishna3251/porfolio-test-33/commit/fdc19ec1363d0f6c8d8bcd3798ae18ab2f725a76) precedes the [main redesign](https://github.com/krishna3251/porfolio-test-33/commit/8f9ce31f09e001ccad1d45d173bba41e547e8368). The [previous handoff](https://github.com/krishna3251/porfolio-test-33/commit/c922ccfad0aa2fb01688fb73d18da85d45090331) is the baseline for this 3D gallery update.

[3D gallery](docs/gallery-3d.jpg) · [Desktop reveal](docs/hero-reveal.jpg) · [Projects](docs/projects-desktop.jpg) · [Desktop home](docs/home-desktop.jpg) · [Mobile home](docs/home-mobile.jpg) · [Grid](docs/thumbnails-desktop.jpg)

These are local production-build captures. Refresh them when the visual design changes.

## Latest changes · 12 December 2026

- [x] Restored the original reveal size in `components/CinemaHero.js`. The radius is 28% of the shorter side with a 64 px minimum. Desktop movement follows the mouse immediately with three samples. Touch keeps the longer trail. The two existing illustrations are unchanged.
- [x] Added an explicit **Enter 3D gallery** link below the homepage projects. **View all** opens all 112 works. The regular Thumbnails route starts with the 12 picks. The 3D renderer loads on demand.
- [x] Rebuilt the 3D view around curved, illuminated walls, framed work, floor reflections and a caption with controls. Drag horizontally, use Previous and Next, or focus the stage for arrow keys, Home, End and wheel navigation. Enter opens the artwork. Escape from the stage returns to the grid.
- [x] Preserved the collection and position through the detail viewer. For example, `/thumbnails?category=ALL&view=3d&frame=12` selects work 13. Frame numbers in URLs start at zero. The artwork viewer also keeps the filename and category.
- [x] Enabled smaller image previews with a retry using the original. Only nearby frames need textures. A failed picture leaves navigation usable. Unsupported WebGL offers a grid button. Below 768 CSS pixels or with reduced motion, visitors get the grid.
- [x] Reworked headings, line spacing, captions and project portrait crops. Mouse movement reveals color in project banners on Home, Projects and Bot Lab. Keyboard focus and touch show the color without tracking. The artwork grid and unzoomed detail viewer tilt slightly on fine pointers when motion is allowed.

## Earlier work

- [x] Lead with Lxeus and Rukiya. Move thumbnails to the next section. Remove the repeated services directory from the homepage and keep the thumbnail request link in Contact.
- [x] Set a shared ink, warm yellow and sky blue palette. Add a feather to the K mark. Keep the pointer reveal and keyboard alternative. Move mobile music controls away from project actions.
- [x] Replace canned terminal logs and invented status figures with interactive browser examples. Keep the About illustration and the local project demos. The new banners replace the small bot avatars.
- [x] Repair 15 ID-like titles and one generic “Content” caption. Rewrite the 56 older display names after inspecting the artwork. Prevent camera counters and raw IDs from appearing as public titles.
- [x] Present 12 selected designs first. Keep All, game filters, the 3D option, direct links, keyboard navigation and zoom. Use 16:9 previews and reduce download size for upload previews.
- [x] Verify 113 source records and 112 distinct images. Two Lavender Lily Garden uploads are byte-identical. Both files and old links remain valid. The archive lists the work once.
- [x] Package Sora, Figtree and Martian Mono through pinned Fontsource dependencies. This avoids the intermittent Google Fonts failure encountered during builds.

## What the examples actually do

| Example | Interaction | Scope |
| --- | --- | --- |
| Lxeus | Choose a slow mode interval and confirm or cancel | Changes a React state value |
| Rukiya | Switch game and ask another question | Uses local game and question data |
| Damu | Edit a list of channels | Normalizes names and removes duplicates |
| R34 | Change a name and tone | Builds a greeting from a template |
| AI Chatbot | Toggle whether a genre carries to the next chat | Compares two simulated conversations |

All five are local illustrations of behaviour. No bot tokens, model calls, saved personal data or live Discord or YouTube changes are involved. Avoid presenting them as measured performance or production transcripts.

## Where to edit

| Area | Files and notes |
| --- | --- |
| Homepage | `app/page.js` sets the order. `components/CinemaHero.js` contains the reveal. `components/Navbar.js` and `components/KMonogram.js` control the navigation and mark. |
| Projects | Edit names, descriptions and URLs in `lib/projects.js`. Interactive examples and banner focal points live in `components/ProjectDemo.js` with `components/ProjectDemo.module.css`. The home and projects page share `components/ProjectsSection.js`. Bot selection lives in `app/bots/page.js`. Preserve both `#rukia` and `#rukiya`. |
| Copy and images | `public/site-media.json` holds current copy, uploads and overrides. Keep fallback copy in `lib/site-media-seed.js` aligned. `components/SelectedWork.js` controls the four homepage artworks independently of the gallery. |
| Gallery | Edit `artworkTitles` and `picks` in `lib/thumbnails.js`. The archive and viewer share filtering and duplicate lookup. Keep original filenames stable. `components/AdminStudio.js` suggests upload titles. |
| 3D view | `components/WorkArchive.js` manages the view switch and filters. `components/ArchiveCorridor3D.js` and its CSS module own the scene and controls. `lib/gallery-placement.mjs` computes positions and dimensions. Keep archive and viewer links in `lib/thumbnails.js` consistent with `app/thumbnails/view/page.js`. |
| Layout | `app/layout.js` imports the active public styles in `app/cinema-system.css` and `app/gallery-viewer.css`. Check imports before editing legacy stylesheets. |
| Contact | `components/ContactFooter.js` uses LinkedIn when `NEXT_PUBLIC_CONTACT_EMAIL` is unset. Only use an address intended for public display. |

## Verification

Use Node 24 and the committed lockfile. Next.js 16.2.6 and React 19.2.4 were used for these checks.

```sh
npm ci
node --test
npm run lint
npm run build
npm run start -- --hostname 127.0.0.1 -p 3110
```

- The clean install and production build passed. Eight tests passed, covering collection and viewer links, old files, titles, frame wrapping, wall alignment and image fitting. ESLint reported zero errors and 11 existing warnings in the older HomeHero, works-wheel and R34 image modules.
- Local Chromium checks covered home, projects, Bot Lab and gallery at 320, 390, 800, 901, 1024 and 1366 CSS pixels. No horizontal overflow was detected. Recheck the text by the flute at the 900 to 901 pixel transition whenever the heading changes.
- Reproduce the interaction checks by trying both moderation outcomes, switching game and question, editing channels, changing character tone and trying both memory settings. Also test the mobile menu with Escape, reduced motion, the desktop reveal and the legacy Rukiya link.
- Open a selected thumbnail, press the right arrow, use Inspect detail, then press Escape twice. Confirm you return to the selected collection. Choose All, select Valorant, open a design and go back. Confirm the filter stays selected.
- In the latest local build, the 1366 × 880 homepage produced a 187 px reveal radius. Desktop checks covered the color lens on three routes, moderation and stream demos, the legacy Rukiya link, and decoding the homepage and selected grid images.
- Gallery checks covered dragging, focused wheel and keyboard controls, wrapping, returning to the fourth pick after zoom, keeping a Valorant filter, and jumping to artwork 112. Simulated WebGL failure offered the grid. Blocking new image loads left Previous usable. Narrow layouts and reduced motion showed the grid.
- In one local Chromium run the first three 1080 px gallery previews transferred about 222 KB combined. This is a local observation. Actual transfer size varies with image format, cache and artwork.
- The browser checks were run locally. Only the Node tests are checked into the repository. The prior audio and mobile menu checks are documented in the previous handoff.

## Open work for the next session

- [ ] After Krishna reconnects hosting and requests a production check, compare the deployed commit with GitHub. Check remote gallery originals, audio playback, the contact destination and the commission link. No deployment was requested in this pass.
- [ ] Smoke-test touch gestures and 3D rendering on real hardware. Emulated widths do not establish device performance. The regular grid remains the primary gallery.
- [ ] If Krishna supplies approved evidence, add a real redacted Discord or YouTube capture per featured project and a verified result. Keep the demo labels until a working integration exists.
- [ ] Optional owner assets include a real portrait, a public résumé and a public contact address. The current site keeps the illustration and existing contact options.
- [ ] Address the 11 legacy lint warnings separately if those modules are maintained.

## How to continue

Check the current branch, recent commits and local changes. Compare them with the links above. Do not overwrite newer admin uploads. Pick the highest-priority open item that fits the owner’s request, run the relevant checks, then update this file in the same change. Record the date, files, verified behaviour, skipped checks and remaining work. Keep credentials out of the repository.
