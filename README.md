# ClientFlow — Client Project Management Dashboard

A full-stack project management dashboard designed to help teams manage clients, projects, tasks, users, schedules, reports, and workspace activity from a centralized platform.

ClientFlow provides role-based dashboards for Administrators, Project Managers, and Developers with secure authentication and a PostgreSQL-backed API.

---

## Overview

ClientFlow is a modern full-stack web application built to simulate a real-world project management platform.

The application allows teams to:

- Create and manage projects
- Create, assign, and track tasks
- Monitor project and task progress
- Manage users and roles
- View project and task schedules
- Analyze workspace performance through reports
- Track recent workspace activity
- Provide different capabilities based on user roles

The project follows a modular architecture with a React frontend and an Express/Prisma backend.

---

## Features

### Dashboard

- Workspace overview
- Project statistics
- Task statistics
- Progress tracking
- Role-aware dashboard experience

### Project Management

- Create projects
- Update project information
- Delete projects
- Assign Project Managers
- Track project status
- Manage project start and end dates

### Task Management

- Create tasks
- Assign tasks to developers
- Update task status
- Set task priority
- Add task descriptions
- Set due dates
- Associate tasks with projects
- Delete tasks

### Calendar

- Project schedules
- Task due dates
- Monthly calendar navigation
- Today navigation
- Event details

### Reports

- Total projects
- Total tasks
- Completed tasks
- Task completion rate
- Task status breakdown
- Task priority breakdown
- Project status overview

### Activity

- Workspace activity timeline
- Project activity
- Task activity
- Activity filtering
- Recent activity tracking

### User Management

Administrators can:

- Create users
- Update users
- Delete users
- Assign roles
- View registered users
- View developers

### Role-Based Access Control

ClientFlow supports three user roles:

| Role | Access |
|------|--------|
| **ADMIN** | User management, Admin Panel, workspace features |
| **PM** | PM Dashboard, project/task management, workspace features |
| **DEVELOPER** | Workspace features and assigned development tasks |

Unauthorized users are prevented from accessing protected routes.

---

## Authentication & Security

ClientFlow uses JWT-based authentication with access and refresh tokens.

### Authentication Features

- Login authentication
- JWT access tokens
- Refresh token mechanism
- HTTP-only cookie support for refresh tokens
- Protected API routes
- Protected frontend routes
- Role-based authorization
- Password hashing with bcrypt
- Automatic access-token refresh
- Secure logout handling

The frontend automatically attempts to refresh an expired access token before requiring the user to log in again.

---

## Tech Stack

### Frontend

- React
- TypeScript
- React Router
- Zustand
- Vite
- CSS

### Backend

- Node.js
- Express
- TypeScript
- JWT
- bcrypt
- Cookie Parser
- CORS

### Database

- PostgreSQL
- Prisma ORM

### Development Tools

- Git
- GitHub
- VS Code
- npm

---

## Architecture

```text
                         ClientFlow
                             |
             +---------------+---------------+
             |                               |
         Frontend                         Backend
             |                               |
      React + TypeScript              Node.js + Express
             |                               |
       React Router                    REST API Routes
             |                               |
          Zustand                    Controllers / Middleware
             |                               |
             +---------------+---------------+
                             |
                           Prisma
                             |
                         PostgreSQL
