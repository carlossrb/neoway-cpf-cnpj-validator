# Frontend - CPF/CNPJ Validator

React SPA frontend for CPF/CNPJ document management.

## Technologies

- **React 19** - UI library
- **TypeScript** - Static typing
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Axios** - HTTP client

## Installation

```bash
pnpm install
```

## Development

```bash
pnpm dev
```

The application will be available at `http://localhost:5173`

## Build

```bash
pnpm build
```

## Configuration

Create a `.env` file in the project root with:

```
VITE_API_URL=http://localhost:3000
```

By default, the application uses `http://localhost:3000` as the API URL.

## Features

- ✅ List documents with pagination
- ✅ Filter by number, type, and status
- ✅ Sort documents
- ✅ Create new document
- ✅ Validate document by number
- ✅ Toggle blocklist status
- ✅ Delete document
- ✅ Dark mode support
