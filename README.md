# VoyageAI

VoyageAI is a Next.js travel-planning application with AI travel plans, student travel guidance, solo safety guidance, a travel optimizer with OpenStreetMap, budget and group travel tools, and a PostgreSQL-backed API foundation.

## Requirements

- Node.js 20.9 or later (use a current supported LTS release where possible)
- npm
- A PostgreSQL database (local PostgreSQL or a hosted provider such as Neon)
- An OpenAI API key for AI features

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```env
OPENAI_API_KEY="your_openai_api_key"
OPENAI_MODEL="gpt-6-luna"
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
AUTH_SECRET="a_random_secret_with_at_least_32_characters"
```

Generate a strong authentication secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Keep `.env.local` private. Never commit it or share it publicly.

## 3. Create the PostgreSQL database

Create a database with your PostgreSQL provider or install PostgreSQL locally. Put its connection string in `DATABASE_URL`.

## 4. Generate Prisma Client and create tables

```bash
npm run db:generate
npm run db:migrate -- --name init
```

To open the database browser:

```bash
npm run db:studio
```

## 5. Start VoyageAI

```bash
npm run dev
```

Open http://localhost:3000.

## Backend API overview

### Authentication

- `POST /api/auth/register` — create an account and start a session
- `POST /api/auth/login` — log in
- `POST /api/auth/logout` — clear the session
- `GET /api/auth/me` — current user

### Trips

- `GET /api/trips` — list the signed-in user's trips
- `POST /api/trips` — save a trip
- `GET /api/trips/:tripId` — get a trip with its budget and groups
- `PATCH /api/trips/:tripId` — update a trip
- `DELETE /api/trips/:tripId` — delete a trip

### Budgets and expenses

- `GET /api/budgets` — list budgets and expenses
- `POST /api/budgets` — create a budget
- `PATCH /api/budgets/:budgetId` — update a budget
- `DELETE /api/budgets/:budgetId` — delete a budget
- `GET|POST /api/budgets/:budgetId/expenses` — list or add expenses
- `PATCH|DELETE /api/budgets/:budgetId/expenses/:expenseId` — update or delete an expense

### Group travel

- `GET|POST /api/groups` — list or create groups
- `GET|DELETE /api/groups/:groupId` — view or delete a group
- `POST /api/groups/:groupId/members` — add a member
- `DELETE /api/groups/:groupId/members/:memberId` — remove a member if they have no recorded payments
- `POST /api/groups/:groupId/expenses` — add a shared expense
- `DELETE /api/groups/:groupId/expenses/:expenseId` — delete a shared expense
- `GET /api/groups/:groupId/settlement` — calculate balances and suggested settlements

### AI assistant and existing AI features

- `POST /api/assistant/chat` — send a chat message (requires login)
- `GET /api/assistant/conversations` — list saved conversations
- `GET|DELETE /api/assistant/conversations/:conversationId` — read or delete a conversation
- `POST /api/generate-itinerary` — generate an itinerary and estimated budget
- `POST /api/generate-optimization` — generate an optimized travel plan
- `POST /api/generate-safety` — generate general solo-travel safety guidance
- `POST /api/generate-student-plan` — generate a student travel plan
- `POST /api/map-route` — geocode locations, calculate a driving route and find mapped nearby places

All account-specific trip, budget, group and conversation endpoints require a valid login session. AI itinerary/safety/student/optimizer endpoints remain available as the existing public generation APIs.

## Notes and limitations

- The Smart Budget Planner and Group Travel screens are connected to the PostgreSQL APIs and require login. Trip APIs are available for saving and managing trips; the existing main itinerary form and some AI feature screens are not yet wired to automatically save their generated results as trips.
- PostgreSQL is not bundled. You must supply a database connection string and run the Prisma migration before using database-backed endpoints.
- The map uses public OpenStreetMap, Nominatim, Overpass and OSRM services. Public endpoints have usage limits and are not a guaranteed production SLA. Nearby places depend on community map data and may be incomplete.
- Authentication uses an HTTP-only, signed session cookie and hashed passwords. This is a starter implementation; before a public production launch, add rate limiting, email verification, password reset, monitoring and a formal security review.
- OSRM's public route endpoint returns driving routes. Selecting Train or Bus in the optimizer does not make the map route a train or bus route.
- AI outputs and prices are estimates, not confirmed availability, live prices or bookings.
