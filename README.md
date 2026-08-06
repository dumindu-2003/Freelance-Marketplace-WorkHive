# WorkHive — Freelance Marketplace

**Connect. Hire. Grow.**

WorkHive is a production-ready MERN freelance marketplace with premium UI, real-time chat, Stripe payments, role-based dashboards, and an admin panel.

---

## Features

- JWT authentication with client, freelancer, and admin roles
- Marketplace with search, filters, sorting, and favorites
- Gig management with multi-tier packages
- Order lifecycle with deliveries, revisions, and reviews
- Real-time messaging (Socket.io) with typing and seen status
- Stripe Checkout (demo mode when keys are not configured)
- Notifications with live updates
- Client, freelancer, and admin dashboards with analytics
- Dark mode, responsive layout, accessible forms

---

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios, Framer Motion, Socket.io Client |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Socket.io, Stripe, Cloudinary |
| UI | Plus Jakarta Sans + Sora, Lucide icons, Recharts |

---

## Project Structure

```
WorkHive/
├── frontend/               # React frontend
│   └── src/
│       ├── components/     # UI, layouts, cards
│       ├── context/        # Auth, theme, socket, notifications
│       ├── pages/          # Landing, auth, marketplace, dashboards
│       ├── services/       # API clients
│       ├── hooks/
│       └── utils/
└── backend/                # Express API
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    ├── socket/
    ├── services/
    ├── validators/
    ├── config/
    └── seed/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas or local MongoDB

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure environment

`backend/.env` is already prepared with:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
```

Optional: set real `CLOUDINARY_*` and `STRIPE_SECRET_KEY` values. Without them, local uploads and demo payments still work.

`frontend/.env`:

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

### 4. Run the app

Terminal 1:

```bash
cd backend
npm run dev
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@workhive.com | Admin123! |
| Client | client1@workhive.com | Client123! |
| Freelancer | alex.rivera@workhive.com | Freelancer123! |
| Freelancer | maya.chen@workhive.com | Freelancer123! |

---

## API Overview

| Prefix | Purpose |
|--------|---------|
| `/api/auth` | Register, login, me |
| `/api/users` | Profiles, freelancers, dashboard |
| `/api/gigs` | Marketplace gigs CRUD |
| `/api/orders` | Orders & status |
| `/api/reviews` | Ratings |
| `/api/chat` | Conversations & messages |
| `/api/notifications` | In-app alerts |
| `/api/payments` | Stripe / demo checkout |
| `/api/categories` | Categories |
| `/api/admin` | Admin analytics & moderation |
| `/api/upload` | Image uploads |

---

## Author

**Dumindu Liyanaarachchi**

---

MIT License
