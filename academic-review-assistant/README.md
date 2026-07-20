# Academic Review Assistant

Academic Review Assistant is a teacher-facing web app for reviewing student English papers. It supports `.docx` upload or pasted text, automatic paper parsing, AI-assisted first-pass feedback, teacher verification, scoring adjustment, and exportable review reports.

This project is designed for demonstration and teaching workflow validation. AI scoring is an auxiliary simulated evaluation and cannot replace a teacher's final judgment or formal journal peer review.

## Implemented Features

- Upload `.docx` files or paste full paper text
- Parse title, abstract, keywords, body sections, references, and word count
- Manually adjust detected section types before review
- Run language review, content and structure review, simulated academic review, or the full workflow
- Review workspace with outline navigation, original/revised/compare views, highlighted comments, accept/reject/edit actions, teacher comments, and autosave
- Report page with AI score, teacher-adjusted score, final score, radar chart, issue lists, revision priorities, teacher final comment, print/PDF export, JSON export, and plain text export
- Rubric settings page with editable dimensions, weights, descriptions, task profile, toggles, default restore, and template saving
- API routes for papers, parsing, comments, reports, rubrics, and review generation
- Mock AI service with Zod-validated output
- Prisma seed script with fully fictional demo teacher, rubric, paper, comments, and report

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- Prisma
- SQLite
- React Hook Form
- Zod
- Recharts
- Mammoth.js
- Zustand
- Lucide React

## Project Structure

```text
academic-review-assistant/
  prisma/
    schema.prisma
    seed.ts
  public/
  scripts/
  src/
    app/
      api/
      review/
      settings/
      globals.css
      layout.tsx
      page.tsx
    components/
      review/
      ui/
      app-shell.tsx
    features/
      home/
      report/
      review/
      rubric/
    lib/
    services/ai/
    store/
    types/
    validations/
  .env.example
  .gitignore
  GITHUB_UPLOAD.md
  next.config.ts
  package.json
  tsconfig.json
```

## Local Requirements

- Node.js 20 or newer is recommended
- npm
- SQLite through Prisma

On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd` instead.

## Installation

```bash
npm install
```

## Environment Variables

Create a local `.env` file from `.env.example`:

```env
AI_API_KEY=
AI_BASE_URL=
AI_MODEL=
USE_MOCK_AI=true
DATABASE_URL="file:./dev.db"
```

Do not commit `.env` or `.env.local`. API keys must stay on the server side and must never be placed in frontend code or committed to GitHub.

## Database Setup

Generate the Prisma client, create the local SQLite database, and load fictional demo data:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

The local SQLite file is created under `prisma/dev.db` when `DATABASE_URL="file:./dev.db"` is used. This database file is ignored by Git and should not be uploaded.

## Start Development

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Mock AI Mode

Mock AI mode is enabled by default:

```env
USE_MOCK_AI=true
```

In this mode, the review workflow uses local deterministic demo review data. It can demonstrate parsing, comment generation, scoring, report display, and teacher override behavior without an external AI service.

## Connect A Real AI Service

1. Set `USE_MOCK_AI=false`.
2. Set `AI_API_KEY` in your local `.env`.
3. Set `AI_BASE_URL` to a safe server-side endpoint, for example an OpenAI-compatible Responses API base URL.
4. Set `AI_MODEL` to the model you have tested for this workflow.
5. Keep all AI integration code in `src/services/ai/`.

If credentials are missing or the live request fails, the current implementation falls back to mock AI so the demo workflow remains usable.

## Build

```bash
npm run build
npm start
```

## Useful Checks

```bash
npm run lint
npm run typecheck
npx tsc --noEmit
```

## Current Limitations

- Authentication is not implemented in this first release.
- Data encryption, per-teacher permissions, audit history, and deletion workflows still need production design.
- `.docx` parsing extracts text but does not preserve advanced Word formatting or round-trip comments.
- Highlight anchoring is suitable for a first release, not a full rich-text annotation engine.
- Word export with comments is still marked as in development.
- Real AI output quality depends on the selected model, prompt, service reliability, and review policy.

## Privacy And Data Safety

- Do not commit real student papers to a public repository.
- Do not store API keys in frontend code or in GitHub.
- Demo data must be fictional.
- Before production use, add authentication, authorization, data encryption, permission management, audit logging, retention controls, and data deletion features.
- AI scoring is only auxiliary simulated feedback. It cannot replace teacher judgment, institutional assessment rules, or formal journal peer review.
- Review exports may contain student identifiers and paper content. Treat generated reports as sensitive data.

## License

License: All rights reserved unless otherwise specified.
