# TaskFlow — Project Management Tool

A full-stack collaborative project management application with a Kanban board, real-time updates, and team member management.

Live Demo:https://project-management-tool-1-7nhl.onrender.com/

## Features

- **User Authentication** — Register, login, and JWT-based session management
- **Project Management** — Create, list, and delete projects
- **Kanban Board** — Drag-and-drop tasks across To Do, In Progress, and Done columns
- **Task Management** — Create, update, delete, and filter tasks by priority and assignee
- **Team Collaboration** — Add/remove members, assign tasks, and comment on tasks
- **Real-time Updates** — Socket.io-powered live notifications and board updates
- **Dark Mode** — Toggle between light and dark themes
- **Responsive Design** — Works on desktop and mobile

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS                    |
| Backend  | Node.js, Express                                |
| Database | NeDB (embedded, file-based)                     |
| Realtime | Socket.io                                       |
| Auth     | JWT + bcryptjs                                  |

## Project Structure

```
├── client/                 # React frontend (Vite + Tailwind)
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # React contexts (Auth, Socket, Theme, Toast)
│       ├── hooks/          # Custom hooks
│       ├── pages/          # AuthPage, Dashboard, Board
│       └── services/       # API client
├── server/                 # Express backend
│   └── src/
│       ├── config/         # DB connection, environment config
│       ├── controllers/    # Route handlers
│       ├── middleware/     # Auth middleware
│       ├── models/         # NeDB models (Project, Task, Comment, Notification)
│       ├── routes/         # Express route definitions
│       └── socket/         # Socket.io event handlers
├── package.json            # Root scripts (build + start)
└── render.yaml             # Render.com deployment config
```

## Getting Started

### Prerequisites

- Node.js >= 18
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/maddurvignesh/project-management-tool.git
cd project-management-tool

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Environment Variables

Create a `server/.env` file:

```env
PORT=5000
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### Running Locally

```bash
# Start the server (from the server directory)
cd server
npm run dev

# In a separate terminal, start the client (from the client directory)
cd client
npm run dev
```

The client runs on `http://localhost:5173` and proxies API requests to the server on `http://localhost:5000`.

### Production Build

```bash
# From the project root
npm run build   # Builds the React client
npm run start   # Starts the server (serves the built client)
```

## API Endpoints

| Method | Endpoint                  | Description              |
| ------ | ------------------------- | ------------------------ |
| POST   | `/api/auth/register`      | Register a new user      |
| POST   | `/api/auth/login`         | Login                    |
| GET    | `/api/auth/me`            | Get current user         |
| GET    | `/api/auth/search`        | Search users by email    |
| GET    | `/api/projects`           | List user's projects     |
| POST   | `/api/projects`           | Create a project         |
| GET    | `/api/projects/:id`       | Get project details      |
| DELETE | `/api/projects/:id`       | Delete a project         |
| POST   | `/api/projects/:id/members`    | Add a member        |
| DELETE | `/api/projects/:id/members/:uid` | Remove a member   |
| GET    | `/api/tasks?project=:id`  | List tasks for a project |
| POST   | `/api/tasks`              | Create a task            |
| PUT    | `/api/tasks/:id`          | Update a task            |
| DELETE | `/api/tasks/:id`          | Delete a task            |
| GET    | `/api/comments?task=:id`  | List comments for a task |
| POST   | `/api/comments`           | Add a comment            |
| GET    | `/api/notifications`      | List notifications       |
| PUT    | `/api/notifications/:id/read` | Mark notification read |

## Deployment

This project is configured for deployment on [Render](https://render.com) via `render.yaml`. It requires a persistent filesystem since NeDB stores data on disk.

## Creator

Built by [maddurvignesh](https://github.com/maddurvignesh)

## License

MIT
