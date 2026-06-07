# 🐾 Smart Sitter

Smart Sitter is a pet-sitting marketplace with **AI built in**. Owners create a
profile for their pet, the AI analyzes the photo and care needs to recommend the
most compatible local sitters, and while you're away the AI turns the sitter's
notes and photos into a warm daily report on your pet's mood and well-being.

**Tech Stack:** MongoDB, Express.js, React.js, Node.js, TypeScript, OpenAI (`gpt-4o-mini`), AWS S3

---

## AI Features

### 1. AI Sitter Matchmaking
- **Profile upload** — owners upload a pet photo, breed, and behavioral/care needs.
- **AI analysis** — OpenAI vision (`gpt-4o-mini`) infers breed characteristics, energy
  level, grooming, diet, and care requirements.
- **Intelligent matching** — the AI scores available local sitters against the pet's
  profile and returns ranked recommendations with a reason for each.

### 2. Smart Check-in & AI Updates
- **Sitter uploads** — sitters post quick notes and photos from their dashboard.
- **AI progress generator** — OpenAI turns each entry into a daily summary.
- **Client dashboard** — owners see an easy-to-read report on mood, activities, and
  overall well-being.

> The OpenAI integration lives in the Node/Express backend (`server/utils/openai.js`)
> and mirrors the model/system-prompt approach from the reference chatbot, using the
> official `openai` Node SDK instead of a separate Python service.

---

## Local Development

### Prerequisites
- Node.js 18+ (the project was verified on Node 20)
- A MongoDB connection string
- An OpenAI API key — https://platform.openai.com/api-keys
- (Optional) AWS S3 bucket + credentials for image uploads

### Server
```bash
cd server
npm install
cp sample.env .env      # then fill in the values
npm run dev             # starts on http://localhost:3001
```

`.env` keys (see `server/sample.env`):
```
JWT_SECRET=your-secret
MONGO_URI=your-mongodb-uri
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini          # optional
REACT_APP_BUCKET_NAME=...         # AWS S3 (image uploads)
REACT_APP_REGION=...
REACT_APP_ACCESS_ID=...
REACT_APP_ACCESS_KEY=...
PORT=3001
NODE_ENV=development
```

### Client
```bash
cd client
npm install
npm start               # starts on http://localhost:3000, proxies API to :3001
```

---

## API Endpoints (AI)

| Method | Path                    | Description |
|--------|-------------------------|-------------|
| POST   | `/pets`                 | Create a pet profile and run AI analysis |
| GET    | `/pets`                 | List the logged-in user's pets |
| GET    | `/pets/:id`             | Get one pet |
| POST   | `/pets/:id/reanalyze`   | Re-run AI analysis |
| GET    | `/pets/:id/matches`     | AI-ranked compatible sitters |
| POST   | `/checkins`             | Sitter posts a check-in; AI generates the report |
| GET    | `/checkins?petId=`      | AI reports for a pet |
| POST   | `/upload/pet-image`     | Upload a pet photo → `{ url }` |
| POST   | `/upload/checkin-images`| Upload up to 4 check-in photos → `{ urls }` |

---

## Deployment

See **[DEPLOY.md](DEPLOY.md)** for full backend + frontend deployment steps.
