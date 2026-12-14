# Tri-Chess

Static game in `public/` plus one serverless function in `api/game.js`.

## Deploy
1. Put this folder in a GitHub repo and import it at vercel.com/new (framework: "Other", no build command), or run `npx vercel` inside this folder.
2. In the Vercel project, open Storage (or Marketplace), add an Upstash Redis database and connect it to the project. This adds the KV_REST_API_URL / KV_REST_API_TOKEN environment variables.
3. Redeploy so the function sees them, then open your URL and share it.
