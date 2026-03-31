# Sehat Saathi AI — Your Personal Health Companion

> A multilingual AI-powered health companion built for Indian users — rural and urban alike. Ask about symptoms, identify medicines, analyze medical reports, and talk to an AI doctor using your voice — all in your own language.

---

## Features

### AI Symptom Checker
Describe your symptoms in plain language and receive a structured analysis including possible conditions, severity level, recommended actions, and when to see a doctor. Responds in your selected language.

### Medicine Insight
Look up any medicine by name to get a full breakdown:
- What it is used for and why a doctor prescribes it
- Recommended dosage and timing
- Possible side effects
- Precautions and contraindications
- Drug interactions to watch out for

### Medicine Photo Scan
Take a photo of any medicine strip, bottle, or blister pack. The AI identifies the medicine using computer vision and provides the same full breakdown — no typing needed.

### Medical Report Analyzer
Upload a photo of your blood test, X-ray report, or any medical document — or paste the text directly. The AI:
- Explains each finding in simple language
- Labels values as Normal, Borderline, or Abnormal
- Provides a plain-language summary
- Tells you what to do next

### Voice Health Assistant
A floating voice assistant available on every page. Tap the mic, speak your health question, and the AI responds in both text and spoken audio. Supports all four languages.

### Analysis Dashboard
Visual charts showing your health activity over time — symptom frequency, medicine searches, and overall usage trends.

### Health History
A searchable log of all your symptom checks, medicine lookups, and report analyses, saved with timestamps and language.

---

## Multi-Language Support

| Code | Language       |
|------|---------------|
| en   | English        |
| hi   | Hindi          |
| cg   | Chhattisgarhi  |
| bh   | Bhojpuri       |

All AI responses are generated in the user's selected language.

---

## Tech Stack

| Layer            | Technology                                      |
|------------------|-------------------------------------------------|
| Frontend         | React 18, Vite, TypeScript                      |
| Styling          | Tailwind CSS, shadcn/ui component library        |
| Animations       | Framer Motion                                   |
| Routing          | Wouter                                          |
| State / Data     | TanStack React Query                            |
| Backend          | Node.js, Express 5, TypeScript                  |
| Database         | PostgreSQL + Drizzle ORM                        |
| API Contract     | OpenAPI 3.0 spec + Orval codegen                |
| AI Models        | OpenAI GPT (chat, vision, audio transcription, TTS) via Replit AI Integrations |
| Voice Pipeline   | Browser MediaRecorder API → STT → LLM → TTS     |
| Image Analysis   | GPT vision (base64 image input)                 |
| Monorepo         | pnpm workspaces                                 |
| Hosting          | Replit                                          |

---

## Architecture

```
sehat-saathi/
├── artifacts/
│   ├── api-server/        # Express REST API
│   │   └── src/
│   │       ├── routes/    # symptoms, medicine, report, voice, history, dashboard
│   │       └── lib/ai.ts  # All OpenAI AI functions
│   └── sehat-saathi/      # React + Vite frontend
│       └── src/
│           ├── pages/     # Home, Symptoms, Medicine, Report, Dashboard, History
│           └── components/ # Layout, VoiceWidget, UI primitives
├── lib/
│   ├── api-spec/          # OpenAPI spec + Orval codegen config
│   ├── api-client-react/  # Auto-generated React Query hooks
│   └── db/                # Drizzle ORM schema + migrations
└── pnpm-workspace.yaml
```

---

## API Endpoints

| Method | Endpoint                        | Description                          |
|--------|---------------------------------|--------------------------------------|
| POST   | /api/symptoms/analyze           | AI symptom analysis                  |
| GET    | /api/medicine/search            | Medicine info by name                |
| POST   | /api/medicine/analyze-image     | Identify medicine from photo         |
| POST   | /api/report/analyze             | Analyze medical report (text/image)  |
| POST   | /api/voice/chat                 | Voice chat (STT → LLM → TTS)         |
| GET    | /api/history                    | Fetch user health history            |
| GET    | /api/dashboard/summary          | Aggregated stats                     |
| GET    | /api/dashboard/symptom-frequency| Symptom frequency chart data         |
| GET    | /api/dashboard/medicine-history | Medicine history chart data          |

---

## Built For

This project was built for a hackathon with the goal of making quality health information accessible to every Indian — regardless of language, literacy level, or internet connectivity constraints.

> Sehat Saathi is not a substitute for professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.
