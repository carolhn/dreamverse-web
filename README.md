# DreamVerse Web

Progressive web application for DreamVerse, an AI-powered platform for
dream interpretation, contextual conversations, voice transcription,
image generation and personal dream journaling.

## Project Status

The frontend is currently under development.

The application foundation, routing, design system, theme configuration,
responsive layouts and automated testing infrastructure have been implemented.

## Planned Features

- Email authentication and Google OAuth.
- Password recovery and session management.
- Dream registration through text or audio.
- AI-powered dream interpretation.
- Contextual conversations with AI.
- Dream image generation and visualization.
- Personal dream journal (Dream Box).
- Profile management and account deletion.
- Light, dark and system themes.
- Responsive and accessible interface.
- Progressive Web App support.

## Tech Stack

| Category        | Technologies                       |
| --------------- | ---------------------------------- |
| Frontend        | React, TypeScript                  |
| Build Tool      | Vite                               |
| Routing         | React Router                       |
| Server State    | TanStack Query                     |
| HTTP Client     | Fetch API                          |
| Validation      | Yup                                |
| Testing         | Vitest, React Testing Library, MSW |
| Infrastructure  | GitHub Actions                     |
| Code Quality    | ESLint, Prettier                   |
| Package Manager | npm                                |

## Design System

DreamVerse uses a custom design system built with Tailwind CSS and
shadcn/ui, following a modern, immersive visual identity.

The design system includes:

- Centralized design tokens for colors, typography, borders and shadows.
- Light, dark and system themes with persistent preferences.
- Dream Loop SVG branding.
- Aurora backgrounds and animated visual elements.
- Responsive navigation and shared application layouts.
- Reusable and accessible UI components.
- Keyboard navigation and reduced motion support.
- Unit tests for shared components and layouts.

## Getting Started

### Prerequisites

- Node.js 24.23.0
- npm 11 or higher
- Running DreamVerse API instance for backend integration

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/carolhn/dreamverse-web.git
cd dreamverse-web
npm ci
```

Create a `.env` file based on `.env.example`.

Start the development server:

```bash
npm run dev
```

The application will be available at http://localhost:5173.

## Environment Configuration

| Variable            | Description     | Default Example       |
| ------------------- | --------------- | --------------------- |
| `VITE_API_BASE_URL` | Backend API URL | http://localhost:3333 |

Environment variables are validated with Yup.

Frontend environment variables are publicly accessible in the browser.
Never store private credentials, API keys or database passwords in
frontend environment files.

## Backend Integration

The frontend communicates with the DreamVerse REST API through a shared
HTTP client built with the native Fetch API.

The API client supports:

- JSON and binary responses.
- Multipart form data.
- Bearer access tokens.
- Centralized error handling.
- Request cancellation.

TanStack Query manages server state, caching, asynchronous operations
and retry policies.

For local development, ensure the backend is running at
http://localhost:3333 and allows requests from http://localhost:5173.

Backend documentation:

- Swagger UI: http://localhost:3333/docs/
- OpenAPI specification: http://localhost:3333/openapi.json

## Project Structure

```text
src/
├── __tests__/
│   ├── mocks/
│   ├── app.test.tsx
│   └── setup.ts
├── app/
│   ├── layouts/
│   ├── providers/
│   └── routes/
├── config/
├── features/
│   ├── auth/
│   ├── dream-box/
│   ├── home/
│   └── settings/
├── services/
├── App.tsx
├── index.css
├── main.tsx
└── vite-env.d.ts
```

The project follows a feature-based architecture, separating application
configuration, shared services and business features.

The `@/` import alias resolves modules from the `src/` directory.

Tests are organized alongside their respective modules, with shared
test configuration and mocks located in `src/__tests__/`.

## Available Scripts

| Command                 | Description                  |
| ----------------------- | ---------------------------- |
| `npm run dev`           | Start the development server |
| `npm run build`         | Build the application        |
| `npm run preview`       | Preview the production build |
| `npm run lint`          | Check code quality           |
| `npm run lint:fix`      | Fix lint issues              |
| `npm run format`        | Format project files         |
| `npm run format:check`  | Check code formatting        |
| `npm run typecheck`     | Check TypeScript types       |
| `npm run test`          | Run automated tests          |
| `npm run test:watch`    | Run tests in watch mode      |
| `npm run test:coverage` | Run tests with coverage      |

## Quality Assurance

Continuous integration validates formatting, linting, TypeScript types,
automated tests, test coverage and application builds.

The minimum global test coverage threshold is 80% for statements,
branches, functions and lines.

Tests use Vitest, React Testing Library and jsdom to validate
application behavior.

Mock Service Worker (MSW) intercepts HTTP requests, allowing tests
to run independently of the backend and external AI providers.

Run the complete test suite with coverage:

```bash
npm run test:coverage
```

Coverage reports are generated in the `coverage/` directory.

## Related Repositories

- [DreamVerse API](https://github.com/carolhn/dreamverse-api) — Backend
  REST API responsible for authentication, database management and
  AI provider integration.

## License

This project is licensed under the [MIT License](LICENSE).
