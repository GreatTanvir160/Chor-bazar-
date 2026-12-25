# Vercel deployment

The Next.js website runs on Vercel. The Discord bot is a separate process and is not part of the website deployment.

## Domains

Add all three domains to the same Vercel project:

- `solarnodebd.com` — main store
- `account.solarnodebd.com` — customer dashboard
- `dash.solarnodebd.com` — admin dashboard

Apply the DNS records Vercel displays at the domain's DNS provider, then wait for Vercel to verify the domains and issue HTTPS certificates. The app shares its session cookie across these subdomains.

## Environment variables

Add the production values from `.env.production.example` to the Vercel project's **Production** environment. Redeploy after changing environment variables. Do not upload `.env` or put server secrets in `NEXT_PUBLIC_*` variables.

Set these public URL and cookie values:

```env
NEXT_PUBLIC_APP_URL=https://solarnodebd.com
NEXT_PUBLIC_ACCOUNT_URL=https://account.solarnodebd.com
NEXT_PUBLIC_ADMIN_URL=https://dash.solarnodebd.com
COOKIE_DOMAIN=.solarnodebd.com
DISCORD_REDIRECT_URI=https://solarnodebd.com/api/auth/discord/callback
```

Configure the same OAuth callback in the Discord Developer Portal. Update Resend and payment-provider callback/webhook settings to point at the production site and their matching API routes.

## Discord bot

Run the bot separately. Set `DISCORD_BOT_API_URL=https://solarnodebd.com` in the bot's environment and share the website's `DISCORD_BOT_API_SECRET` with it securely. The bot sends this secret as the `x-discord-bot-secret` header to the website's Discord API routes. Never expose the secret to browser code.
