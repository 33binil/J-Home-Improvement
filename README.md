# J Home Improvement: home page hero

Vite, React, Tailwind CSS and JavaScript. The hero is a 10-second film. Each scroll plays it to the next title, where it stops.

    npm install
    npm run dev

Needs Node.js 20.19 or newer. `npm run build` writes the live site to `dist/`.

## How the scroll film works

One calm scroll, swipe or arrow key plays the film to the next stop and holds there. A fast scroll, or scrolling again before it gets there, runs it on through the stops. Scrolling up plays it backwards. The stops are the start, "Built Around Your Clinic", the four cabinet titles and the logo. After the logo the page scrolls on as usual.

The original videos are 30 frames per second, which looks like separate pictures when scrolled slowly. The files here are 120 frames per second, with the in-between frames made by Apple's frame interpolation, and have a keyframe every few frames so any moment can be shown quickly.

| File in `public/film` | Used for |
|---|---|
| `wide.mp4` | Laptops and tablets on their side, 2560 x 1440 |
| `tall.mp4` | Phones and upright tablets, 1080 x 1920 |
| `*-preview.mp4` | Small copy that works while the full film downloads |
| `*.webp` | First frame, shown before any video is ready |

The films have no titles in them, because the page adds its own. The `clinic-walkthrough` videos have titles burned in, so do not use those directly.

Each visitor downloads only the files for their screen. When remaking the phone film, turn it sideways before the frame interpolation and back afterwards: Apple's tool darkens the frames it makes for upright video, which shows as blinking lights. A normal video export will not scroll smoothly: replacements need the same frame rate and close keyframes.

## Where to change things

| What | File |
|---|---|
| Side text, when it appears, left or right, where the film stops | `src/hero/scenes.js` |
| Text size and position, logo, scroll hint | `src/hero/Hero.jsx` |
| How fast the film plays between stops | `src/hero/stepper.js` (`SPEED`), and how easily fast scrolling passes them (`KEEP_GOING`, `FAST_PASS`) |
| Brand purple | `src/index.css` (`--color-brand`) |
| Logo | `src/assets/logo.svg`, and `public/logo.svg` for the browser tab |

Add the next home page sections below `<Hero />` in `src/App.jsx`. "Built Around Your Clinic" is part of the film, so changing it needs a new video.

## Developer menu

The round button in the corner shows only with `npm run dev`. To show it in a live build, add `VITE_DEVTOOLS=true` to `.env`.
