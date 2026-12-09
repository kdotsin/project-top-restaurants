# Top Restaurants

A web app for saving New York City restaurants into your own lists. Log in, create a list, search for a restaurant by name, save it, then rate it from 1 to 5 and keep notes about it.

Built with Node.js, Express, MongoDB, React, TypeScript, and Tailwind CSS. Restaurant search uses the Geoapify API.

## Live Site

- Frontend: https://project-top-restaurants-1.onrender.com
- Backend: https://project-top-restaurants.onrender.com

## Running Locally

You need Node.js, a MongoDB connection string, and a Geoapify API key.

**Backend**

```bash
cd backend
npm install
```

Create `backend/.env`:

```
MONGO_URI=your MongoDB connection string
PORT=3000
JWT_SECRET=a long random string
GEOAPIFY_API_KEY=your Geoapify API key
```

```bash
npm run dev
```

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## API Endpoints

All routes except register and login require an `Authorization: Bearer <token>` header. Users can only access their own data.

| Method | Route | Description |
|---|---|---|
| POST | `/api/users/register` | Create an account |
| POST | `/api/users/login` | Log in and get a token |
| GET | `/api/users/me` | Get your account |
| PUT | `/api/users/me` | Update your account |
| DELETE | `/api/users/me` | Delete your account and all your lists |
| GET | `/api/projects` | Get your lists |
| POST | `/api/projects` | Create a list |
| GET | `/api/projects/:projectId` | Get one list |
| PUT | `/api/projects/:projectId` | Update a list |
| DELETE | `/api/projects/:projectId` | Delete a list and its restaurants |
| GET | `/api/projects/:projectId/tasks` | Get a list's restaurants |
| POST | `/api/projects/:projectId/tasks` | Save a restaurant to a list |
| GET | `/api/tasks/:taskId` | Get one restaurant |
| PUT | `/api/tasks/:taskId` | Update a restaurant's name or rating |
| DELETE | `/api/tasks/:taskId` | Remove a restaurant |
| POST | `/api/tasks/:taskId/notes` | Add a note to a restaurant |
| PUT | `/api/tasks/:taskId/notes/:noteId` | Edit a note |
| DELETE | `/api/tasks/:taskId/notes/:noteId` | Delete a note |
| GET | `/api/search?q=` | Search NYC restaurants by name |
