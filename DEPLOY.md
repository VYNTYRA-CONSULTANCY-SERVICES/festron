# Cloudflare Workers Deployment Guide

## Setup Instructions

### 1. Get Cloudflare Credentials

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/login)
2. Click on your profile → API Tokens
3. Create new token with Workers permissions
4. Copy your **Account ID** from the Workers dashboard

### 2. Add GitHub Secrets

In your GitHub repository:
1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Add the following secrets:

```
CLOUDFLARE_API_TOKEN = <your-api-token>
CLOUDFLARE_ACCOUNT_ID = <your-account-id>
FIREBASE_API_KEY = <your-firebase-api-key>
FIREBASE_PROJECT_ID = <your-firebase-project-id>
FIREBASE_AUTH_DOMAIN = <your-firebase-auth-domain>
```

### 3. Deploy

Every push to `main` branch will automatically:
1. Build the Next.js app
2. Deploy to Cloudflare Workers
3. Update your Worker at `festron.jamianil37.workers.dev`

### Current Status

- ✅ Worker deployed: https://festron.jamianil37.workers.dev
- ✅ GitHub Actions workflow ready
- ⏳ Waiting for GitHub secrets configuration

## Local Testing

```bash
# Build
npm run build

# Test locally
npm run worker:build

# Deploy manually
npx wrangler deploy
```

## Firebase Configuration

The app uses Firebase for authentication. Ensure your Firebase config is set in:
- `src/lib/firebase.ts`

Environment variables used:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`

## Troubleshooting

If deployment fails:
1. Check GitHub Actions logs
2. Verify all secrets are set correctly
3. Ensure `wrangler.toml` is valid
4. Run `npm run build` locally to test

## Resources

- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [GitHub Actions](https://github.com/features/actions)
