# Top Restaurants

A web app for saving restaurants in New York City into your own lists. Log in, create a list, search for a restaurant by name, save it, then give it a 1–5 rating and keep notes about it.

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT login, bcrypt password hashing
- **Frontend:** React, TypeScript, Vite, react-router-dom, axios, Tailwind CSS
- **Restaurant data:** [Geoapify Geocoding (autocomplete) API](https://www.geoapify.com/geocoding-api/), built on OpenStreetMap

In the code, a list is a **Project** and a restaurant is a **Task**.

## Setup

You need Node.js 20 or newer, a MongoDB database (for example a free MongoDB Atlas cluster), and a free Geoapify API key from https://myprojects.geoapify.com.

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env` with these four values:

```
MONGO_URI=your MongoDB connection string
PORT=3000
JWT_SECRET=a long random string
GEOAPIFY_API_KEY=your Geoapify API key
```

You can make a `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

If you use MongoDB Atlas, add your IP address under **Network Access**, or the server can't connect.

Start the server:

```bash
npm run dev
```

You should see `Connected to MongoDB` and `Server running at localhost: 3000`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). Keep the backend running too: the frontend sends every `/api` request to it on port 3000.

Don't open `index.html` with VS Code Live Server. The app has to run through Vite.

## Live site

- Frontend: _add your Render static site URL here_
- Backend: _add your Render web service URL here_

The free Render backend goes to sleep after 15 minutes without visits, so the first request after that can take up to a minute.

## Deploying to Render

**Backend (Web Service):** root directory `backend`, build command `npm install`, start command `npm start`. Environment variables: `MONGO_URI`, `JWT_SECRET`, `GEOAPIFY_API_KEY`, and `CLIENT_URL` (the frontend's Render URL, so the backend accepts requests from it). Render sets `PORT` itself.

**Frontend (Static Site):** root directory `frontend`, build command `npm install && npm run build`, publish directory `dist`. Environment variable: `VITE_API_URL` = the backend's Render URL followed by `/api`. Add a rewrite rule from `/*` to `/index.html` so refreshing a page like `/lists/123` works.

**MongoDB Atlas:** under Network Access, allow the addresses Render connects from (see the note in Render's dashboard), or `0.0.0.0/0`.

## API

Every route except register and login needs an `Authorization: Bearer <token>` header. A user can only see and change their own data. Anyone else's list, restaurant, or note returns 404.

| Method | Route | What it does |
|---|---|---|
| POST | `/api/users/register` | Create an account, returns a token |
| POST | `/api/users/login` | Log in, returns a token |
| GET, PUT, DELETE | `/api/users/me` | View, update, or delete your account (deleting also removes your lists and restaurants) |
| GET, POST | `/api/projects` | Your lists, or create a list |
| GET, PUT, DELETE | `/api/projects/:projectId` | One list (deleting also removes its restaurants) |
| GET, POST | `/api/projects/:projectId/tasks` | A list's restaurants, or save a restaurant to it |
| GET, PUT, DELETE | `/api/tasks/:taskId` | One restaurant (PUT changes name or rating) |
| POST | `/api/tasks/:taskId/notes` | Add a note |
| PUT, DELETE | `/api/tasks/:taskId/notes/:noteId` | Edit or delete a note |
| GET | `/api/search?q=` | Search restaurants in the NYC area by name |

The Geoapify key stays on the server. The browser only calls `/api/search`.

## Credits

Search by [Geoapify](https://www.geoapify.com/). Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
