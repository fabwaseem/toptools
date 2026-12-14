# TopTools

A collection of free online tools for images, PDFs, text, developers and more, built with Next.js. Most tools run entirely in the browser, so your files do not leave your device.

**Live:** https://toptools-omega.vercel.app

Backend API: [toptool-api](https://github.com/fabwaseem/toptool-api)

## Features

- More than 200 tools, organised by category: image, PDF, text, developer, security, color, QR code, calculators, data, SEO, network, audio, video, file and more
- Client-side processing for most tools (image editing, PDF merge and split, text and developer utilities)
- Server-assisted tools for PDF password protect/unlock, image compression and a few network lookups, through the API
- Category and tool pages with per-tool SEO metadata, sitemap and robots
- Accounts via Better Auth, favourites and usage tracking
- Installable PWA with an offline indicator

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Radix UI, TanStack Query, Better Auth client, pdf-lib, pdf.js, zod.

## Quick start

```bash
npm install
cp .env.example .env.local    # or create it with the variables below
npm run dev                   # http://localhost:3000
```

The tool catalogue (categories, names, usage counts, favourites) is served by the API, so run [toptool-api](https://github.com/fabwaseem/toptool-api) locally on port 3001, or point `NEXT_PUBLIC_API_URL` at a deployed instance.

Other scripts: `npm run build`, `npm run lint`, `npm run check-types`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the TopTools API (defaults to `http://localhost:3001`) |

## Adding a tool

Tools are standalone client components under `components/tools/<category>/` and are registered by slug in `lib/tool-registry.tsx`. The dynamic route `app/tools/[category]/[slug]` renders the header, SEO schema and the component. See [`components/tools/README.md`](components/tools/README.md).

## Deployment

Any Next.js host works (`railway.json` and `nixpacks.toml` are included for Railway). Set `NEXT_PUBLIC_API_URL` to the deployed API.

## License

[MIT](LICENSE)

Built by [Waseem Anjum](https://fabwaseem.com).
