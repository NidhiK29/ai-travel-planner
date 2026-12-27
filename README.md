# AI Travel Planner
Full-stack trip planner: Next.js, TypeScript, Tailwind CSS v4, Prisma, Neon PostgreSQL, any OpenAI-compatible AI, optional Google Maps/Places.

## Run locally (Node 20+)
1. `npm install`
2. Copy the template: `cp .env.example .env` (Windows: `copy .env.example .env`)
3. Create a free project at neon.tech and paste its connection string into `DATABASE_URL`
4. `npm run db:push`
5. `npm run dev`, then open http://localhost:3000

Restart the server after editing `.env`. With no `AI_API_KEY` the app runs in demo mode.

## Deploy (Vercel)
Push to GitHub, import the repo in Vercel, add the same environment variables, deploy.

## Notes
- "Verified" means Google Places returned a match. Check it before relying on it. Costs are always estimates.
- There is no login: anyone with the URL can see and delete trips and use your API quota. Add authentication and rate limiting before sharing widely.

## API
`GET /api/trips`, `POST /api/trips`, `GET /api/trips/:id`, `DELETE /api/trips/:id`
