# J Home Improvement website

Vite, React, Tailwind CSS and JavaScript. The hero is a 10-second film. Each scroll plays it to the next title, where it stops.

    npm install
    npm run dev

Needs Node.js 22 or newer. `npm run build` writes the live site to `dist/`.

## Pages

Every page has its own `.html` file (title and search description) and a component in `src/pages`.

| Address | Page |
|---|---|
| `/` | Home: scroll film, shop, how buying works, whole-clinic quotes, renovations |
| `/shop/` | All nine products |
| `/shop/operatory/` and so on | One product: choose a type, add to cart |
| `/cart/` | Cart and card payment |
| `/order/` | Thank-you page after paying |
| `/services/` | Steps of a project, complete clinics, replacement |
| `/renovations/` | Residential and commercial renovations |
| `/about/` | About the company |
| `/contact/` | Phone, email and quote form |

Company details, product lists and steps are in `src/site.js`. The quote form saves to Supabase. Until Supabase is connected it opens the visitor's email app instead.

To add a page: copy an `.html` folder, change its `data-page`, add the component to `src/main.jsx`, the folder to `vite.config.js` and the link to `NAV` in `src/site.js`.

## Shop: Supabase and Stripe

Prices are in the Supabase table `products`. The visitor pays on Stripe's own page, so card numbers never reach this site. The price charged always comes from the database, not from the browser.

Set it up once:

1. Make a project at supabase.com, open its SQL Editor and run `supabase/migrations/20261225000000_shop.sql`.
2. In the Table Editor, open `products` and fill in `price_cents` (125000 means $1,250.00) and, if useful, `details`. An item without a price shows "Ask for a price".
3. Copy `.env.example` to `.env.local` and fill in the project URL and the publishable key. Set the same two values where the site is hosted, then build again.
4. In the Supabase dashboard under Edge Functions, add the secrets `STRIPE_SECRET_KEY` (start with a test key) and `SITE_URL` (the address of the live site).
5. Put the functions online:

       npx supabase login
       npx supabase functions deploy --project-ref YOUR_PROJECT_REF

6. In Stripe, add a webhook to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Add its signing secret as `STRIPE_WEBHOOK_SECRET`.
7. Buy something with a Stripe test card. The row in `orders` should change from `pending` to `paid`. Then switch to the live key and a live webhook.

Never put the Stripe secret key or the Supabase secret key in `.env.local` or in the code.

Orders are in `orders` and quote requests in `quote_requests`. Only `paid` orders were paid; `pending` ones were started and not finished. No email is sent for a new quote request yet.

Prices are in Canadian dollars; the secret `CURRENCY` changes what is charged and `money` in `src/shop/api.js` what is shown. Tax is not added until Stripe Tax is set up and the secret `AUTOMATIC_TAX` is `true`. Delivery addresses are limited to Canada in `supabase/functions/checkout/index.ts`.

`VITE_SAMPLE_PRICES=true` in `.env.local` shows made-up prices with `npm run dev` only, until Supabase is connected.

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

The sections below the film are in `src/pages/Home.jsx`. Page pictures are in `public/images`, cut from the film. "Built Around Your Clinic" is part of the film, so changing it needs a new video.

## Developer menu

The round button in the corner shows only with `npm run dev`. To show it in a live build, add `VITE_DEVTOOLS=true` to `.env`.
