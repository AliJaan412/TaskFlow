# TaskFlow

A full-stack task management application built to demonstrate a production-style
.NET + React skill set: a layered ASP.NET Core Web API secured with JWT, and a
React + TypeScript client with a Kanban-style task board.

## Tech stack

| Layer    | Technology |
|----------|------------|
| Backend  | ASP.NET Core 8 (C#), Entity Framework Core, SQLite, JWT auth (BCrypt password hashing), Swagger/OpenAPI, xUnit + Moq |
| Frontend | React, TypeScript, Vite, Tailwind CSS |

## Architecture

The backend follows a **Clean Architecture** style layering so that business
logic, data access, and HTTP concerns are each isolated in their own project
and only depend inward:

```
TaskFlow.Api            → Controllers, middleware, DI composition (Program.cs)
      ↓ depends on
TaskFlow.Application     → Services (business logic), DTOs, repository/service interfaces
      ↓ depends on
TaskFlow.Infrastructure  → EF Core DbContext, repository implementations, JWT/password helpers
      ↓ depends on
TaskFlow.Domain          → Entities and enums only, no external dependencies
```

Request flow: **Controller → Service → Repository → DbContext**. Controllers
never talk to EF Core directly; services never know about HTTP; repositories
are the only place that touches `DbContext`.

## Project structure

```
backend/
  TaskFlow.sln
  TaskFlow.Domain/
    Entities/            User, Project, TaskItem
    Enums/               TaskItemStatus, TaskItemPriority
  TaskFlow.Application/
    Common/
      Interfaces/        IUserRepository, IProjectRepository, ITaskItemRepository,
                          IPasswordHasher, IJwtTokenGenerator
      Exceptions/         NotFoundException, BadRequestException, ConflictException, UnauthorizedException
    Dtos/
      Auth/               RegisterRequestDto, LoginRequestDto, AuthResponseDto
      Projects/           ProjectDto, CreateProjectDto, UpdateProjectDto
      Tasks/              TaskItemDto, CreateTaskItemDto, UpdateTaskItemDto
    Services/             IAuthService/AuthService, IProjectService/ProjectService, ITaskItemService/TaskItemService
  TaskFlow.Infrastructure/
    Persistence/          TaskFlowDbContext, EF Core migrations
    Repositories/         UserRepository, ProjectRepository, TaskItemRepository
    Security/             PasswordHasher (BCrypt), JwtTokenGenerator, JwtSettings
  TaskFlow.Api/
    Controllers/          AuthController, ProjectsController, TaskItemsController
    Middleware/            ExceptionHandlingMiddleware, ErrorResponse
    Extensions/            ClaimsPrincipalExtensions (current-user id from JWT)
    Program.cs             composition root: DI, JWT auth, CORS, Swagger
  TaskFlow.Api.Tests/
    Services/              TaskItemServiceTests (xUnit + Moq)

frontend/                 React + TypeScript client (Vite, Tailwind)
```

## Getting started — backend

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)

### Setup

```bash
cd backend
dotnet restore

# Apply EF Core migrations and create the local SQLite database
dotnet ef database update --project TaskFlow.Infrastructure --startup-project TaskFlow.Api
```

> Migrations also run automatically on startup (`Database.Migrate()` in
> `Program.cs`), so the explicit step above is optional for local dev.

### Configuration

Copy `backend/.env.sample` to `backend/.env` and fill in a real JWT secret if
you plan to run outside of local dev. For local development the defaults in
`appsettings.json` work out of the box (SQLite file, permissive CORS for
`http://localhost:5173`). See `.env.sample` for every supported override and
how it maps to `appsettings.json`.

**Never commit a real JWT secret or `.env` file** — both are gitignored.

### Run the API

```bash
cd backend/TaskFlow.Api
dotnet run
```

- API: `http://localhost:5080` (or whatever `ASPNETCORE_URLS` you set)
- Swagger UI (Development only): `http://localhost:5080/swagger`

### Run the tests

```bash
cd backend
dotnet test
```

## API overview

All endpoints are prefixed with `/api`. `Projects` and `Tasks` endpoints
require a `Authorization: Bearer <token>` header and are scoped to the
authenticated user — a user can only ever see and modify their own projects
and tasks.

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/projects` | List the current user's projects |
| GET | `/api/projects/{id}` | Get a project |
| POST | `/api/projects` | Create a project |
| PUT | `/api/projects/{id}` | Update a project |
| DELETE | `/api/projects/{id}` | Delete a project (cascades to its tasks) |
| GET | `/api/tasks/project/{projectId}` | List tasks for a project |
| GET | `/api/tasks/{id}` | Get a task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

Full request/response schemas are available in Swagger UI once the API is
running in Development mode.

## Security notes

- Passwords are hashed with BCrypt, never stored or logged in plain text.
- JWTs are signed with HMAC-SHA256 using a secret sourced from configuration
  (never hardcoded) — see `backend/.env.sample`.
- Every `Projects`/`Tasks` query is scoped by the authenticated user's id at
  the repository layer, so one tenant can never read or modify another's data.
- Unhandled exceptions are caught by `ExceptionHandlingMiddleware` and mapped
  to safe, generic JSON error responses — internal exception details are
  logged server-side, never returned to the client.

## Getting started — frontend

### Prerequisites

- Node.js 20+

### Setup

```bash
cd frontend
npm install
cp .env.sample .env   # defaults already point at http://localhost:5080/api
npm run dev
```

- App: `http://localhost:5173`
- Make sure the backend is running first (CORS is configured for
  `http://localhost:5173` — see `backend/appsettings.json`).

### Frontend project structure

```
frontend/src/
  api/            axios client (attaches JWT, handles 401s) + auth/projects/tasks calls
  types/          TypeScript types mirroring the backend DTOs
  context/        AuthContext + AuthProvider (session state, persisted in localStorage)
  hooks/          useAuth, useProjects/useTasks (React Query wrappers around the api/ calls)
  components/
    layout/       AppLayout, AuthLayout, ProtectedRoute
    ui/           Modal
    projects/     ProjectCard, ProjectFormModal
    tasks/        TaskCard, TaskColumn, TaskFormModal
  pages/          LoginPage, RegisterPage, ProjectsPage, TaskBoardPage
  utils/          validation.ts (shared client-side validation helpers)
```

### Features

- Register/login backed by the API's JWT endpoints; the token is attached to
  every request via an axios interceptor, and a 401 response clears the
  session and redirects to `/login`.
- Project list with create/edit/delete.
- Kanban-style task board (To Do / In Progress / Done) per project, with
  native HTML5 drag-and-drop to move a task between columns, plus an edit
  form for the same change.
- Client-side validation on the project and task forms, mirroring the
  backend's DTO validation rules.

### Build

```bash
cd frontend
npm run build
```

---

Both halves were verified together end-to-end (register → create project →
create/move/edit/delete tasks → delete project → logout → login) with a
headless-browser smoke test before committing.
