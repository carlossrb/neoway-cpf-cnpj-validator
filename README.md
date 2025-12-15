# Neoway - CPF/CNPJ Validator

Full-stack application for CPF/CNPJ document validation and management, developed for the Neoway technical test.

## Overview

This project consists of a complete solution for managing and validating CPF (Brazilian individual taxpayer ID) and CNPJ (Brazilian company taxpayer ID) documents. It includes a RESTful API backend and a modern React frontend.

## Project Structure

```
neoway-cpf-cnpj-validator/
├── backend/          # NestJS backend API
│   ├── packages/
│   │   ├── shared/  # Shared utilities and types
│   │   └── validator/ # Main API application
│   └── README.md    # Backend documentation
├── frontend/        # React SPA frontend
│   └── README.md    # Frontend documentation
└── README.md        # This file
```

## Features

### Backend

- CPF/CNPJ validation with verifier digit algorithm
- RESTful API with CRUD operations
- Filtering, sorting, and pagination
- Blocklist functionality
- PostgreSQL database with Prisma ORM
- Redis cache for query counter
- Docker containerization
- API documentation with Scalar
- Unit and integration tests

### Frontend

- Modern React SPA with TypeScript
- Document listing with pagination
- Advanced filtering and sorting
- Document creation and validation
- Blocklist status toggle
- Dark mode support
- Responsive design

## Quick Start

### Prerequisites

- **Node.js** >= 24.x
- **pnpm** >= 10
- **Docker** and **Docker Compose** (optional, but recommended)

### Installation

1. **Clone or extract the project**

   ```bash
   cd neoway-cpf-cnpj-validator
   ```

2. **Install backend dependencies**

   ```bash
   cd backend
   pnpm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   pnpm install
   ```

### Running with Docker (Recommended)

1. **Start all services** (PostgreSQL, Redis, API, and migrations)

   ```bash
   cd backend
   docker-compose up
   ```

   The API will be available at `http://localhost:3000`

2. **Start the frontend**

   ```bash
   cd ../frontend
   pnpm dev
   ```

   The frontend will be available at `http://localhost:5173`

### Running Locally (Without Docker)

1. **Setup Backend**

   ```bash
   cd backend

   # Install dependencies
   pnpm install

   # Generate Prisma Client
   pnpm generate

   # Build shared package
   pnpm build

   # Setup environment variables (create .env file)
   # See backend/README.md for details

   # Run migrations
   pnpm migrate:dev

   # Start development server
   pnpm start:dev
   ```

2. **Setup Frontend**

   ```bash
   cd frontend

   # Install dependencies
   pnpm install

   # Create .env file with API URL
   echo "VITE_API_URL=http://localhost:3000" > .env

   # Start development server
   pnpm dev
   ```

## Documentation

- **[Backend Documentation](./backend/README.md)** - Complete backend setup, API endpoints, and configuration
- **[Frontend Documentation](./frontend/README.md)** - Frontend setup and features

## Tech Stack

### Backend

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **Prisma** - Next-generation ORM
- **PostgreSQL** - Relational database
- **Redis** - In-memory data store
- **Vitest** - Testing framework
- **Turborepo** - Monorepo build system

### Frontend

- **React 19** - UI library
- **TypeScript** - Static typing
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **React Router** - Client-side routing
- **Axios** - HTTP client

## Environment Variables

### Backend

See `backend/README.md` for complete environment variable documentation.

Key variables:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_HOST` - Redis host
- `REDIS_PORT` - Redis port
- `VALIDATOR_PORT` - API server port

### Frontend

- `VITE_API_URL` - Backend API URL (default: `http://localhost:3000`)

## Testing

### Backend

```bash
cd backend
pnpm test
```

### Frontend

```bash
cd frontend
pnpm test
```

## Build

### Backend

```bash
cd backend
pnpm build
```

### Frontend

```bash
cd frontend
pnpm build
```

## Docker

The backend includes Docker Compose configuration for easy development setup:

```bash
cd backend
docker-compose up
```

This will start:

- PostgreSQL database
- Redis cache
- Run migrations automatically
- Start the API server

## License

This project was developed for the Neoway technical test.

## Author

Developed as part of the Neoway technical assessment.
