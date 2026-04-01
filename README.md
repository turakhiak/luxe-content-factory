# Luxe Content Factory

A local-first content pipeline for creating Instagram Reels, YouTube Shorts, and long-form YouTube videos about weird and wonderful luxury news.

Runs entirely on your machine. All API keys stored locally in SQLite. Nothing leaves localhost.

## Quick start

```bash
./start.sh
```

Then open http://localhost:3333

## What it does

**Pipeline tab** — Track all content pieces through 6 stages: Scout → Script → Voice → Visuals → Edit → Publish. Filter by status, approve pieces for publishing, reject bad outputs.

**Create tab** — Start a new piece by typing a topic ("Hermès café in Kyoto"), picking a format (Reel / YT Short / YT Long), and choosing a mode:
- **Autopilot** — agents run the full pipeline, you review before publish
- **Co-pilot** — you supply some assets (your voiceover, a script), agents fill the gaps
- **On-demand** — you pick a specific topic, agents produce one piece

**Library tab** — Browse your published and ready-to-review content.

**Settings tab** — Manage API keys and choose default providers for each pipeline stage. Switch between Gemini, Anthropic, Runway, ElevenLabs, Azure, etc. per-category. Live cost estimate updates as you change providers.

## API keys you need

| Service | What for | Required? | Cost |
|---------|----------|-----------|------|
| Gemini API | Scripting, images (Nano Banana), video (Veo 3.1), TTS, search | Yes | Free tier + pay-per-use |
| Azure Speech | TTS voiceover | For month 1 (free $200 credits) | $0 |
| Azure OpenAI | DALL-E 3 backup images | Optional (free credits) | $0 |
| Claude Pro | Claude Code for building/debugging | You have this | $20/mo |
| Anthropic API | Premium scripting (optional) | Optional | ~$60-100/mo |
| Runway API | Fallback video gen | Optional | ~$120-200/mo |
| ElevenLabs | Expressive TTS after Azure credits expire | Optional | $5/mo |
| NewsAPI | News discovery | Optional (free tier) | $0 |
| Instagram Graph API | Auto-publish Reels | For publishing | Free (Meta Business) |
| YouTube Data API v3 | Auto-upload videos | For publishing | Free (Google Cloud) |

Enter all keys in the Settings tab. They're stored in `data/factory.db` on your machine.

## Project structure

```
luxe-factory/
├── start.sh                    # One-command launcher
├── package.json
├── jsconfig.json
├── next.config.js
├── .env.example                # Template (copy to .env.local)
├── scripts/
│   └── setup-db.js             # SQLite schema + seed
├── data/
│   └── factory.db              # Local database (auto-created)
├── src/
│   ├── app/
│   │   ├── layout.js           # Root layout + fonts
│   │   ├── globals.css         # Luxury dark theme
│   │   ├── page.js             # Main dashboard (all 4 tabs)
│   │   └── api/
│   │       ├── jobs/
│   │       │   ├── route.js    # GET (list) / POST (create)
│   │       │   └── [id]/
│   │       │       └── route.js # GET / PUT / DELETE
│   │       └── keys/
│   │           ├── route.js    # GET (masked) / PUT (save)
│   │           └── [provider]/
│   │               └── route.js # GET (unmasked, for agents)
│   └── lib/
│       ├── db.js               # SQLite singleton
│       └── providers.js        # Provider registry + cost data
```

## API endpoints

All local — no auth needed.

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/jobs | List all jobs (optional `?status=queued`) |
| POST | /api/jobs | Create a job `{title, format, mode, providers}` |
| GET | /api/jobs/:id | Get one job |
| PUT | /api/jobs/:id | Update job `{status, step, ...}` |
| DELETE | /api/jobs/:id | Delete a job |
| GET | /api/keys | Get settings + masked keys |
| PUT | /api/keys | Save keys + settings `{keys: {...}, settings: {...}}` |
| GET | /api/keys/:provider | Get unmasked key (for agent scripts) |

## Next steps: wiring up the agents

The dashboard is ready. The next layer is the agent execution engine — Claude Code teammates that read jobs from the API, call the configured providers, and write results back. The architecture:

1. A **runner script** polls `/api/jobs?status=queued`, picks up the next job
2. For each job, it spawns agents in sequence based on the job's `providers` config
3. Each agent calls the relevant API (Gemini for scripting, Veo for video, etc.)
4. After each step, it PUTs the job with `{step: N+1, status: "generating"}`
5. After the final step, it sets `{status: "review"}` and waits for your approval
6. You click "Approve" in the dashboard → status becomes `"published"`

## Tech stack

- **Next.js 14** — App Router, API routes, React frontend
- **better-sqlite3** — Zero-config local database
- **Outfit + Fraunces** — Typography (body + display)
- Luxury dark theme with gold accents
