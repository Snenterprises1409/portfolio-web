# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Contact enquiry email notifications

Copy `.env.example` to `.env` for local development, then fill in the values. `.env` is ignored by Git, so secrets stay local. Enquiries are saved to the private Supabase `contact_enquiries` table and emailed through Resend. Configure the server variables in your hosting provider's server environment as well:

- `SUPABASE_URL`: the project URL.
- `SUPABASE_SECRET_KEY`: the Supabase secret API key. The legacy `SUPABASE_SERVICE_ROLE_KEY` is also accepted. Keep this key server-side only; never use a `VITE_` prefix or expose it to browser code.
- `SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key used by server-side auth and data requests.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`: the public project URL and publishable key used by browser-side Supabase features.

- `RESEND_API_KEY`: a server-only Resend sending key. Never add it to browser code or commit it.
- `ENQUIRY_FROM_EMAIL`: for test mode, use `S.N Enterprises <onboarding@resend.dev>`. A custom sender requires a verified domain.
- `ENQUIRY_NOTIFICATION_EMAIL`: optional; defaults to the public contact email in `src/lib/site.ts`. While using `onboarding@resend.dev`, Resend only delivers to the address associated with your Resend account.

If the email settings are missing or delivery fails, the enquiry remains saved in Supabase and is still visible in the admin dashboard. Resend sends the notification with an idempotency key to avoid duplicate messages when a submission is retried, and the notification's reply address is the email entered on the form. If the server key is missing, the enquiry is still saved and the server log records the missing variable name without logging enquiry details. For local Resend account access, run `npx resend-cli@latest login` in your own terminal, then create a sending-only key and place it in your local `.env` or deployment secrets. Do not paste API keys into chat.

### Deploying on Cloudflare

Set the server variables (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, and any email/challenge secrets you use) as encrypted Worker secrets in Cloudflare. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Cloudflare build environment because Vite embeds these public values into the browser bundle. Never set a secret key with a `VITE_` prefix.

`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in `.env.example` are for authenticating Wrangler during deployment only. Put them in your CI/deployment secret store (or your ignored local `.env` when deploying locally); do not configure the Cloudflare API token as a Worker runtime secret or commit it.
