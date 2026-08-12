# TicketFlow - MERN Ticket Management System

TicketFlow is a polished role-based support ticket application built for the take-home task. It uses React, DaisyUI, Express, MongoDB, JWT authentication, public user registration, ticket priorities, and server-side permission checks.

## What each role can do

| Role | Permissions |
| --- | --- |
| User | Register, log in, create prioritized tickets, search/filter requests, view details and status history |
| Admin | View and filter all tickets, review team workload, and assign or reassign engineers |
| Engineer | View and filter only assigned tickets, review customer details, and make valid status updates |

All three dashboards include a responsive role sidebar, KPI cards, mobile-friendly ticket lists, desktop tables, relative timestamps, priority badges, and a slide-over ticket details panel.

Additional dashboard tools stay deliberately simple and data-driven:

- Users get ticket-history notifications and can open the related ticket directly.
- Admins get a customer directory, engineer workload cards, live status/priority reports, safe CSV export, and browser-saved dashboard preferences.
- Engineers get assigned-ticket notifications and a concise knowledge base for workflow and priority guidance.

## Ticket workflow

```text
User creates ticket -> unassigned
Admin assigns engineer -> pending
Engineer starts work -> in_progress
Engineer can pause work -> on_hold
on_hold can return to in_progress
Engineer completes work -> resolved
resolved is final
```

From `in_progress`, an engineer may either put the ticket `on_hold` or directly mark it `resolved`. Reassigning a non-resolved ticket changes its status back to `pending` so the new engineer starts with a clear queue.

## Demo accounts

Run the seed command before logging in.

| Role | Email | Password |
| --- | --- | --- |
| User | `user@demo.com` | `User@123` |
| Admin | `admin@demo.com` | `Admin@123` |
| Engineer | `engineer@demo.com` | `Engineer@123` |
| Engineer 2 | `engineer2@demo.com` | `Engineer2@123` |

The second engineer makes it easy to demonstrate ticket reassignment.

## Project structure

```text
ticket-management-system/
├── client/                  React + Tailwind CSS + DaisyUI
│   └── src/
│       ├── components/      Reusable UI components
│       ├── context/         Login state
│       └── pages/           User, Admin and Engineer dashboards
└── server/                  Node.js + Express + MongoDB
    └── src/
        ├── controllers/     Easy request logic
        ├── middleware/      JWT and role checks
        ├── models/          User and Ticket schemas
        ├── routes/          API routes
        └── utils/           Allowed status changes
```

## Run locally

### 1. Install dependencies

Open a terminal in the project folder:

```bash
npm install
npm run install:all
```

### 2. Create the backend environment file

Inside `server`, copy `.env.example` and rename the copy to `.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=write_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

Do not upload `.env` to GitHub. It contains private credentials and is already ignored by `.gitignore`.

### 3. Save demo accounts in MongoDB

```bash
npm run seed
```

The seed is safe to run again. It creates the accounts if missing and updates them if they already exist.

### 4. Start frontend and backend

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs at [http://localhost:5000](http://localhost:5000).

## API routes

| Method | Route | Allowed role | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create a new User account and receive JWT |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Logged in | Read the current account |
| POST | `/api/tickets` | User | Create a ticket |
| GET | `/api/tickets/my` | User | Get own tickets |
| GET | `/api/tickets/all` | Admin | Get every ticket |
| GET | `/api/users` | Admin | Get user accounts without passwords |
| GET | `/api/users/engineers` | Admin | Get engineer accounts |
| PATCH | `/api/tickets/:id/assign` | Admin | Assign or reassign engineer |
| GET | `/api/tickets/assigned` | Engineer | Get assigned tickets |
| PATCH | `/api/tickets/:id/status` | Engineer | Make a valid status change |

## Important backend security checks

- The role is read from the logged-in database account, not from frontend input.
- Public registration always saves `role: "user"`; browser input cannot create Admin or Engineer accounts.
- Passwords are hashed with bcrypt before MongoDB stores them.
- A user ID for `createdBy` comes from the JWT. A user cannot create a ticket for someone else.
- The user ticket query always filters with `createdBy: req.user._id`.
- Only an admin route can assign or reassign.
- The selected assignee must exist and have the `engineer` role.
- An engineer's ticket query always filters with `assignedTo: req.user._id`.
- Before a status update, the server compares the ticket's `assignedTo` with the logged-in engineer.
- The server validates every requested status transition.

Frontend route protection improves the user experience, but backend checks are the real security layer.

## Tests and build

```bash
npm test
npm run build
```

## Deployment outline

### Backend on Render or Railway

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Add `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` environment variables.
- Set `CLIENT_URL` to the deployed frontend URL.

### Frontend on Vercel or Netlify

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_API_URL=https://your-backend-domain/api`.

## AI usage note

AI was used to help plan the folder structure, create initial UI components, and review repetitive code. I manually checked and tested the role middleware, ownership queries, engineer assignment validation, status-transition rules, environment-variable handling, and frontend production build. The final workflow and naming were simplified so the project can be explained clearly in an interview.

## Suggested interview explanation

"The JWT tells the backend who is logged in. The `protect` middleware verifies the token, and `allowRoles` checks the role. Controllers then perform a second resource-level check. For example, an engineer can access the engineer route, but the controller still checks that the ticket's `assignedTo` ID matches that engineer. This prevents both wrong-role access and access to another engineer's tickets."
