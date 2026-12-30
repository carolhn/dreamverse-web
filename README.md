# DreamVerse Web

Progressive web application for DreamVerse, an AI-powered platform for
dream interpretation, contextual conversations, voice transcription,
image generation and personal dream journaling.

## Project Status

The frontend is currently under development.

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

| Category        | Technologies      |
| --------------- | ----------------- |
| Frontend        | React, TypeScript |
| Build Tool      | Vite              |
| Code Quality    | ESLint            |
| Package Manager | npm               |

## Getting Started

### Prerequisites

- Node.js 24.23.0
- npm 11 or higher

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/carolhn/dreamverse-web.git
cd dreamverse-web
npm ci
```

Start the development server:

```bash
npm run dev
```

The application will be available at http://localhost:5173.

## Project Structure

```text
src/
├── App.tsx
├── index.css
└── main.tsx
```

## Available Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Build the application        |
| `npm run lint`    | Check code quality           |
| `npm run preview` | Preview the production build |

## Quality Assurance

The project currently uses ESLint and TypeScript to ensure code quality
and type safety.

Automated testing and continuous integration will be configured during
the upcoming development stages.

The planned minimum global test coverage threshold is 80%.

## Related Repositories

- [DreamVerse API](https://github.com/carolhn/dreamverse-api) — Backend
  REST API responsible for authentication, database management and
  AI provider integration.

## License

This project is licensed under the [MIT License](LICENSE).
