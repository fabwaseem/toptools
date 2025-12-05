This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

### Railway

This project is configured for deployment on Railway. See [RAILWAY.md](./RAILWAY.md) for detailed deployment instructions.

Quick steps:
1. Create a Railway project and connect your GitHub repo
2. Set environment variables (`NEXT_PUBLIC_API_URL` pointing to your backend)
3. Deploy!

Railway will automatically:
- Install dependencies
- Build the Next.js application
- Start the production server

### Other Platforms

The application can be deployed to any platform that supports Next.js:

1. Set `NEXT_PUBLIC_API_URL` environment variable to your backend API URL
2. Run `npm ci && npm run build`
3. Start with `npm run start`

### Environment Variables

Create a `.env.local` file for local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

For production, set:
- `NEXT_PUBLIC_API_URL` - Your backend API URL (e.g., `https://api.toptools.dev`)
- `NODE_ENV=production` - Set automatically on most platforms

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
