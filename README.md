# J Home Improvement: home page hero

Vite, React, Tailwind CSS and JavaScript. The hero is a 10-second film that plays forwards and backwards as you scroll.

    npm install
    npm run dev

Needs Node.js 20.19 or newer. `npm run build` writes the live site to `dist/`.

## How the scroll film works

The two videos are exported as 300 WebP frames each, and a canvas shows the frame that matches the scroll position. This stays smooth on iPhones, where scrubbing a video file stutters.

| Folder | Used for | Size |
|---|---|---|
| `public/frames/wide` | Laptops and tablets on their side, 1920 x 1080 | 11 MB |
| `public/frames/tall` | Phones and upright tablets, 1080 x 1920 | 8 MB |
| `public/frames/sharp` | One 2880 x 1620 still, loaded when scrolling stops on a large or Retina screen | about 60 KB each |

Each visitor downloads only the set for their screen.

## Where to change things

| What | File |
|---|---|
| Side text, when it appears, left or right, scroll length and pace | `src/hero/scenes.js` |
| Text size and position, logo, scroll hint | `src/hero/Hero.jsx` |
| Brand purple | `src/index.css` (`--color-brand`) |
| Logo | `src/assets/logo.svg`, and `public/logo.svg` for the browser tab |

Add the next home page sections below `<Hero />` in `src/App.jsx`. "Built Around Your Clinic" is part of the film, so changing it needs new frames.

## Developer menu

The round button in the corner shows only with `npm run dev`. To show it in a live build, add `VITE_DEVTOOLS=true` to `.env`.
