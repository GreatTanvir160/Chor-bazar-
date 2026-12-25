hello
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Email delivery

Verification, password reset, welcome, order, and invoice emails use Resend when `RESEND_API_KEY` is configured. Add these server-only values to `.env`:

```env
RESEND_API_KEY="re_..."
EMAIL_FROM="CHOR BAZARplace <onboarding@resend.dev>"
```

For production, verify your domain in Resend and use a sender address from that domain. Without an API key, emails are printed as previews in the server terminal instead of being sent.

## Vercel deployment

Deploy this Next.js application from the `main` branch of the GitHub repository. Configure `solarnodebd.com`, `account.solarnodebd.com`, and `dash.solarnodebd.com` as domains on the same Vercel project so store, customer, and admin routing share the app and session cookie.

Set the production variables from `.env.production.example` in Vercel. Use the exact OAuth callback `https://solarnodebd.com/api/auth/discord/callback`, and configure payment-provider webhooks to use the URLs in their respective API routes. Keep all API keys and bot credentials server-only.

The Discord bot runs separately from the website. Set its `DISCORD_BOT_API_URL` to `https://solarnodebd.com` and configure the same `DISCORD_BOT_API_SECRET` on the bot and website; the bot uses the `x-discord-bot-secret` header for its website API requests.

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
