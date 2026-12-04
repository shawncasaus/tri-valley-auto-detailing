# Tri-Valley Auto Detailing

Marketing site for Tri-Valley Auto Detailing, an auto detailing business serving Livermore, Pleasanton, Dublin and San Ramon.

**Live site:** https://www.trivalleyautodetailing.com

## Stack

- [Next.js 15](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Framer Motion](https://motion.dev) for animation, [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling
- [SendGrid](https://sendgrid.com) for contact form emails
- Hosted on [Vercel](https://vercel.com)

## Getting started

Requires Node.js 22.

```bash
npm install
cp env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `SENDGRID_API_KEY` | Yes | SendGrid API key with Mail Send permission |
| `BUSINESS_EMAIL` | Yes | Where contact form submissions are sent |
| `FROM_EMAIL` | Yes | Sender address; must be verified in SendGrid |

The site builds without these, but the contact form returns an error until they're set. See [EMAIL_SETUP.md](EMAIL_SETUP.md) for SendGrid setup.

> **Heads up:** `npm run dev` with real values in `.env.local` sends real emails when you submit the contact form.

## Project layout

```
src/
  app/
    page.tsx              Home: hero, services, reviews, contact form
    about/                About page
    gallery/              Gallery page
    api/contact/route.ts  Contact form endpoint
    layout.tsx            Site metadata, structured data, header/footer
    sitemap.ts, robots.ts SEO
  components/             UI sections and cards
  lib/
    sendgrid.ts           Email sending
    emailTemplates.ts     Business notification + customer confirmation emails
public/
  images/, media/         Photos and background videos
```

## Contact form

`POST /api/contact` validates the submission, then sends two emails in parallel: a notification to `BUSINESS_EMAIL` and a confirmation to the customer.

Spam protection:

- **Honeypot:** a hidden `website` field. Submissions that fill it get a fake success response and nothing is sent.
- **Minimum fill time:** submissions under 3 seconds after the form loads are treated the same way.
- **Rate limit:** 5 per IP per 10 minutes. This is in-memory, so on Vercel it's per serverless instance. For a hard global limit, add a Vercel Firewall rate-limit rule on `/api/contact`.

User input is HTML-escaped before it goes into email templates.

## Media

Keep files in `public/` small. They're served as-is, or through `next/image`.

- **Photos:** max 2400px on the long edge, JPEG around quality 80. Render with `next/image`.
- **Videos:** H.264 MP4, no audio, `+faststart`. Example:

  ```bash
  ffmpeg -i input.mp4 -vf "scale=720:-2" -c:v libx264 -preset slow -crf 28 \
    -pix_fmt yuv420p -an -movflags +faststart output.mp4
  ```

  Give each video a `poster` frame, and lazy-load anything below the fold (see `Reviews.tsx`).

## Deployment

Vercel's GitHub integration deploys automatically:

- Pushes to `main` go to production.
- Pull requests get a preview deployment.

Set the environment variables above in **Vercel → Project → Settings → Environment Variables**.

## CI

`.github/workflows/ci.yml` runs on every pull request and every push to `main`:

1. `npm ci`
2. Lint
3. `npm audit` (fails on high-severity production vulnerabilities)
4. Production build
