# Notes App (MERN: Node + React + MySQL)

A full-stack notes app with authentication, rich text notes, Pino logging, global error handling, Mocha/Jest tests and SonarQube analysis.

## Stack
Node.js, Express, MySQL (`mysql2`), JWT + bcrypt, zod, Pino + pino-http, Mocha/Chai/Sinon/Supertest, React 18 (Vite), TipTap rich text editor, Jest + React Testing Library, SonarQube, Git.

## Setup

1. Start MySQL (and SonarQube) with Docker. The schema loads automatically:
   ```bash
   docker compose up -d mysql
   ```
   Without Docker, run `backend/db/schema.sql` in your own MySQL server.
2. Backend:
   ```bash
   cd backend
   cp .env.example .env      # edit DB credentials and JWT_SECRET
   npm install
   npm run dev               # http://localhost:5000
   ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev               # http://localhost:5173 (proxies /api to :5000)
   ```

## Tests
```bash
cd backend && npm test      # Mocha/Chai + c8 coverage
cd frontend && npm test     # Jest + coverage
```

## SonarQube
```bash
docker compose up -d sonarqube      # http://localhost:9000 (admin/admin)
# create a project + token in the UI, run the tests first so lcov reports exist, then:
sonar-scanner -Dsonar.token=YOUR_TOKEN
```

## API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | No | Register |
| POST | /api/auth/login | No | Log in, returns JWT |
| POST | /api/auth/logout | Yes | Logs the event |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/notes?search= | Yes | List/search own notes |
| GET | /api/notes/:id | Yes | One note |
| POST | /api/notes | Yes | Create |
| PUT | /api/notes/:id | Yes | Update |
| DELETE | /api/notes/:id | Yes | Delete |

## Design notes
- Layers: routes → controllers → services → repositories. Every note query filters by `user_id`, and other users' notes return 404.
- Note HTML is sanitized on the server (`sanitize-html`) to prevent XSS.
- Pino logs every HTTP request/response, user activity (signup, login, note create/update/delete) and errors; `Authorization` headers and passwords are redacted.
- `middleware/errorHandler.js` is the global handler: it logs via Pino and hides internal details on 500 errors.
