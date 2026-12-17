# JobFair Platform

React + Vite + Tailwind frontend, Node.js + Express + MongoDB backend.
Organizers create job fairs and share two public links: one for companies, one for candidates.
The public forms are text only (no resume upload).

All values below are **dummy**. Replace them later with real ones.

## Folder structure
```
jobfair-platform/
├── backend/
│   ├── server.js              # Express app, CORS, MongoDB connection
│   ├── seed.js                # dummy data
│   ├── .env                   # PORT, MONGO_URI, JWT_SECRET (dummy)
│   ├── middleware/auth.js     # JWT check
│   ├── models/                # Organizer, JobFair, Company, Candidate
│   └── routes/                # organizer.js, jobfairs.js
└── frontend/
    ├── .env                   # VITE_API_URL=http://localhost:5000 (dummy)
    └── src/
        ├── api.js             # API_URL and fetch helper (token from localStorage)
        ├── App.jsx            # routes
        ├── components/        # Layout, Field
        └── pages/             # Home, AuthPage (signup/login), Dashboard,
                               # CreateJobFair, JobFairDetail, PublicRegister
```

## Run it

You need Node.js 20+ and MongoDB running locally (`mongodb://127.0.0.1:27017`),
or a MongoDB Atlas string in `backend/.env` as `MONGO_URI`.

**1. Backend**
```
cd backend
npm install
npm run seed      # optional: adds dummy organizer, job fairs, companies, candidates
npm run dev       # http://localhost:5000
```

**2. Frontend** (second terminal)
```
cd frontend
npm install
npm run dev       # http://localhost:5173
```

Demo login after seeding: **demo@jobfair.com** / **demo1234**

## Pages

| Page | URL | Login |
|---|---|---|
| Home | `/` | no |
| Organizer signup | `/signup` | no |
| Organizer login | `/login` | no |
| Dashboard (list + Create JobFair) | `/dashboard` | yes |
| Create JobFair | `/dashboard/create` | yes |
| JobFair detail (2 buttons, 2 public links, registrations) | `/dashboard/jobfair/:id` | yes |
| Company register | `/jobfair/:id/company-register` | **no** |
| Candidate register | `/jobfair/:id/candidate-register` | **no** |

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/organizer/signup` | no | name, email, password. Returns `{ token, organizer }` |
| POST | `/api/organizer/signin` | no | email, password. Returns `{ token, organizer }` |
| POST | `/api/jobfairs` | JWT | create job fair (name, date, venue, city, description) |
| GET | `/api/jobfairs` | JWT | my job fairs with company and candidate counts |
| GET | `/api/jobfairs/:id` | JWT | job fair + its companies + candidates |
| GET | `/api/public/jobfairs/:id` | no | basic info for the public forms |
| POST | `/api/jobfairs/:id/company-register` | no | companyName, contactPerson, mobile, email, industry, jobRoles, vacancies |
| POST | `/api/jobfairs/:id/candidate-register` | no | fullName, mobile, email, college, qualification, skills |

Send the token as `Authorization: Bearer <token>`. The frontend stores it in
`localStorage` under the key `token`.

## Use your real API later
- Frontend: change `VITE_API_URL` in `frontend/.env` (then restart `npm run dev`).
- Backend: change `MONGO_URI` and set a long random `JWT_SECRET` in `backend/.env`.
  Set `CLIENT_URL` to your frontend URL (comma separated for several) so CORS allows it.
- Never commit the real `.env` files (they are in `.gitignore`).

## Notes
- Mobile numbers must be 10 digits. The same email can register only once per job fair.
- JobFair has `organizerId`. Company and Candidate have `jobfairId`.
