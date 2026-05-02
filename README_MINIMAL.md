# RealEstate Task Manager with AI Assistant

Minimal task management web service for real estate agencies, with AI assistant powered by MCP.

## Features

- **Task Management**: Create, read, update, delete tasks with priority and status
- **AI Assistant**: Chat interface for client request processing
- **TypeScript**: Full type safety across frontend and backend

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:5173` for the web interface.

## Project Structure

```
src/
├── web/              # React frontend (Vite + MUI)
│   ├── pages/        # Tasks, AI pages
│   ├── components/   # Task and AI components
│   ├── redux/        # State management (tasks, ai)
│   └── services/     # API client
├── server.ts         # MCP server with Groq AI
└── bridge.ts         # Express HTTP adapter
```

## Tech Stack

- **Frontend**: React 18 + TypeScript + Material-UI + Redux Toolkit + Vite
- **Backend**: Node.js + MCP + Groq AI
- **Build**: TypeScript + Vite

## API Routes

- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/ai/process-request` - Chat with AI assistant
- `POST /api/ai/suggest-task` - Generate task suggestion
