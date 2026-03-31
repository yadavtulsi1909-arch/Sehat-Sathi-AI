# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2)

## Project: Sehat Saathi AI (Health Companion AI)

A personal health companion web app for Indian users with:
- AI Symptom Checker (multi-language: English, Hindi, Chhattisgarhi, Bhojpuri)
- Medicine Insight — search by name OR photo scan (vision AI)
- Medical Report Analyzer — paste text OR upload image of report
- Voice Health Assistant — floating mic widget, STT → AI → TTS pipeline
- Analysis Dashboard with charts
- Health History tracking

### Key Features
- Language selector (en/hi/cg/bh) in nav bar, passed to all AI calls
- AI responses returned in the selected language
- All history stored in PostgreSQL via Drizzle ORM
- Floating voice widget visible on all pages (bottom-right)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── sehat-saathi/       # React + Vite frontend (root path /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## API Routes

- `POST /api/symptoms/analyze` — AI symptom analysis
- `GET /api/medicine/search?name=...&language=...` — Medicine info via AI
- `POST /api/medicine/analyze-image` — Identify medicine from photo (vision AI)
- `POST /api/report/analyze` — Analyze medical report (text or image)
- `POST /api/voice/chat` — Voice chat: STT → LLM → TTS pipeline
- `GET /api/history` — Fetch history (type=all|symptom|medicine)
- `POST /api/history` — Add history entry
- `DELETE /api/history/:id` — Delete history entry
- `GET /api/dashboard/summary` — Summary stats
- `GET /api/dashboard/symptom-frequency` — Symptom frequency chart data
- `GET /api/dashboard/medicine-history` — Medicine history chart data

## DB Schema

- `health_history` table: id, type (symptom|medicine), title, content (JSON), language, created_at

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Codegen

Run: `pnpm --filter @workspace/api-spec run codegen`

## Dev Commands

- API server: `pnpm --filter @workspace/api-server run dev`
- Frontend: `pnpm --filter @workspace/sehat-saathi run dev`
- DB push: `pnpm --filter @workspace/db run push`
