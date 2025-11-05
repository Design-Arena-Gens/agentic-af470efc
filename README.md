# Agentic Social Launchpad

Multimodal Next.js dashboard that pairs AI image/video generation with one-click social distribution. Provide a creative brief, select destinations, and the agent produces assets, builds captions, and pushes them to your configured broadcast stack.

## Features

- Dual-mode asset generation (image + video) powered by OpenAI and Replicate with SVG/MP4 fallbacks.
- Unified timeline that tracks rendered media, captions, and publishing state in real time.
- Buffer integration for cross-network syndication plus webhook fallback for no-code tooling.
- Production-ready Next.js 16 app directory project with TypeScript and ESLint.

## Getting Started

```bash
npm install
cp .env.example .env.local
# fill in the environment variables described below
npm run dev
```

### Environment

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Enables GPT Image generation. Leave empty to use the gradient placeholder. |
| `REPLICATE_API_TOKEN` | Powers video generation via AnimateDiff. Leave empty to serve the bundled fallback clip. |
| `BUFFER_ACCESS_TOKEN` | Required to publish directly through Buffer. |
| `BUFFER_PROFILE_IDS` | JSON map of Buffer profile IDs keyed by platform slug, e.g. `{ "instagram": "profile-id" }`. |
| `SOCIAL_WEBHOOK_URL` | Optional webhook for custom automations when Buffer is not configured. |

### Commands

- `npm run dev` – local development server.
- `npm run lint` – lint check via ESLint.
- `npm run build` – production build.

## Publishing Workflow

1. Enter a detailed prompt and optional cross-network caption.
2. Toggle the asset types (image and/or video) you want the agent to generate.
3. Pick the social platforms you want to broadcast to.
4. Submit to render assets and publish them immediately when auto-publish is enabled.

The agent will call Buffer when credentials are present and fall back to posting the payload to `SOCIAL_WEBHOOK_URL`. Without integrations the UI still renders assets locally for manual download.

## Deployment

The project is optimized for Vercel. After verifying `npm run build`, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-af470efc
```

Once live, confirm the production build:

```bash
curl https://agentic-af470efc.vercel.app
```

## Notes

- Buffer profile IDs can be retrieved via `GET https://api.bufferapp.com/1/profiles.json?access_token=...`.
- Replicate video model can be swapped by updating the version hash in `src/lib/agent.ts`.
- Placeholder media ship with the repo for predictable demos when API keys are unavailable.
