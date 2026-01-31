# AroundU – Location-Based Event Discovery Platform

AroundU is a full-stack MERN application that lets users discover nearby events by location and interests, and lets organizers list and promote events. Users can explore without logging in, register to save events, set reminders, and post reviews with ratings.

## Tech Stack

- **Frontend:** React, Tailwind CSS, React Router, Context API
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (with GeoJSON for location-based queries)
- **Auth:** JWT (optional Google OAuth)
- **Maps:** Google Maps API (optional; fallback list view when no key)

## Design System (Colors)

| Use Case   | Name          | Hex Code  |
|-----------|---------------|-----------|
| Primary   | Deep Indigo   | `#3A4191` |
| Secondary | Electric Purple| `#8E54E9` |
| Accent    | Teal Mint     | `#47D1B2` |
| Background| Soft Pearl    | `#F8F9FC` |
| Text      | Charcoal Blue | `#1A202C` |

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- (Optional) Google Maps API key and/or Google OAuth credentials

## Setup

### 1. Clone and install

```bash
cd "D:\vibe coding"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, CLIENT_URL, and optionally GOOGLE_CLIENT_ID/SECRET
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env: set VITE_API_URL=http://localhost:5000/api (or leave default if using proxy)
# Optional: VITE_GOOGLE_MAPS_KEY, VITE_GOOGLE_CLIENT_ID for maps/OAuth
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Vite proxies `/api` to the backend when using default config.

### 4. Seed data (optional)

With the backend running and MongoDB connected:

```bash
cd backend
npm run seed
```

This creates:

- **Users:** `alex@example.com`, `sam@example.com`, `jordan@example.com` (password: `password123`)
- **Organizer:** `sam@example.com`
- Sample events (featured, popular) and a few reviews

## Project Structure

```
D:\vibe coding\
├── backend/
│   ├── src/
│   │   ├── config/       # DB connection
│   │   ├── controllers/  # auth, events, users, reviews, reminders
│   │   ├── middleware/   # auth (protect, authorize), errorHandler
│   │   ├── models/       # User, Event (GeoJSON), Review, Reminder
│   │   ├── routes/       # auth, users, events, reminders
│   │   ├── scripts/      # seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Layout, Navbar, Footer, EventCard, EventMap
│   │   ├── context/     # AuthContext
│   │   ├── pages/       # Landing, Explore, EventDetail, Login, Register, Profile, SavedEvents, MyReminders, OrganizerDashboard, CreateEvent, EditEvent, EventAnalytics
│   │   ├── services/    # api (axios)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## API Overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`
- **Users:** `GET/PUT /api/users/profile`, `POST/DELETE /api/users/saved-events/:eventId`
- **Events:** `GET /api/events` (query: `lat`, `lng`, `maxDistance`, `category`, `featured`, `search`, `page`, `limit`), `GET /api/events/featured`, `GET /api/events/popular`, `GET /api/events/:id`, `POST/PUT/DELETE /api/events` (organizer), `GET /api/events/organizer/my-events`, `GET /api/events/organizer/analytics/:eventId`
- **Reviews:** `GET /api/events/:eventId/reviews`, `POST/DELETE /api/events/:eventId/reviews`
- **Reminders:** `GET /api/reminders`, `POST/DELETE /api/events/:eventId/reminders`

Location-based search uses MongoDB GeoJSON `$near` on `Event.location` (coordinates array: `[longitude, latitude]`).

## Features

- **Landing:** About section, featured and popular events, explore without login
- **Auth:** Register, login, JWT, role (user/organizer), optional Google OAuth
- **Explore:** Filters (category, featured, search), “Use my location”, list view and map view
- **Event detail:** Description, date, venue, organizer, save, reminder, reviews (1–5 stars), map
- **User:** Profile (interests, reminder preference), saved events, reminders
- **Organizer:** Dashboard, create/edit/delete events, upload poster URL, mark featured, analytics (views, saves, reminders, reviews, average rating)

## Environment Variables

**Backend (.env):**  
`PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CLIENT_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, (optional) Cloudinary for uploads.

**Frontend (.env):**  
`VITE_API_URL`, `VITE_GOOGLE_MAPS_KEY`, `VITE_GOOGLE_CLIENT_ID`.

## Running for demo

1. Start MongoDB.
2. `cd backend && npm install && cp .env.example .env` → set `MONGODB_URI` and `JWT_SECRET` in `.env` → `npm run seed` → `npm run dev`.
3. `cd frontend && npm install && npm run dev`.
4. Open `http://localhost:5173`, explore events, sign up as user or organizer, save events, set reminders, and post reviews.
