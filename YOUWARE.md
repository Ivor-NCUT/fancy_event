# FancyEvents - Event Discovery Platform

This is a modern React application for discovering and managing events, built with React 18, TypeScript, Vite, and Tailwind CSS.

## Project Status

- **Project Type**: React + TypeScript Modern Web Application
- **Entry Point**: `src/main.tsx`
- **Build System**: Vite 7.0.0
- **Styling System**: Tailwind CSS 3.4.17
- **Backend**: Youbase (Hono + Drizzle ORM + SQLite)

## Key Features

### User Features
- **Event Discovery**: Browse upcoming and past events with filtering by date, location, and type.
- **User Profile**: Manage bookmarks, update nickname and avatar.
- **Event Submission**: Users can submit events for review.
- **Authentication**: Secure login via email (Magic Link) or other providers.

### Admin Features
- **Dashboard**: Overview of events.
- **Event Management**: Approve, reject, edit, delete, and **pin** events.
- **Admin Management**: View list of administrators, add new admins by email, and remove admins.
- **Access Control**: Role-based access control for admin pages.

## Architecture

### Directory Structure

```
project-root/
├── backend/               # Youbase Backend (Hono + Drizzle)
│   ├── src/index.ts       # API Routes and Logic
│   └── ...
├── src/                   # Frontend Source
│   ├── api/               # API Client
│   ├── components/        # Reusable UI Components
│   ├── pages/             # Page Views (Home, Admin, Profile)
│   ├── context/           # Global State (Auth)
│   └── ...
└── ...
```

## Development Guide

### Backend
- **Deploy**: `cd backend && npx edgespark deploy`
- **Schema**: Defined in `backend/src/__generated__/db_schema.ts`

### Frontend
- **Run Dev**: `npm run dev`
- **Build**: `npm run build`

## Version Control

- **Remote**: `origin` → `https://github.com/Ivor-NCUT/fancy_event.git` (branch `main`)
- **Tracked**: frontend source only (`src/`, configs, `public/`); `dist/`, `backend/`, `node_modules/`, `chat/` are gitignored
- **Push**: requires a GitHub PAT (fine-grained, Contents read/write on `fancy_event`) supplied at push time; sandbox has no stored git credentials

## Design Principles

- **Modern & Clean**: Minimalist aesthetic with focus on content.
- **Responsive**: Fully optimized for mobile and desktop.
- **Interactive**: Smooth transitions and immediate feedback.
