# Neoway - CPF/CNPJ Validator

Backend application for CPF/CNPJ validation and management developed for the Neoway technical test. The application features a REST interface for CPF/CNPJ management (CRUD) with filtering, sorting, and blocklist functionalities.

## Features

- ✅ CPF/CNPJ number validation (verifier digit) on lookup and inclusion
- ✅ REST interface for frontend integration
- ✅ Status route (`/status`) with server uptime and query count since startup
- ✅ Data storage in PostgreSQL
- ✅ Redis cache for query counter and performance optimization
- ✅ Docker containerization
- ✅ Unit and integration tests
- ✅ Scalar API documentation

## Architecture

- **Monorepo**: Turborepo + pnpm workspaces
- **Backend**: NestJS with Prisma ORM
- **Database**: PostgreSQL
- **Cache**: Redis (for query counter and distributed caching)
- **Documentation**: Scalar
- **Tests**: Vitest

## Prerequisites

- Node.js >= 24.x
- pnpm >= 10
- Docker and Docker Compose (optional, but recommended)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url> # or copy zip file to your local machine
cd neoway-cpf-cnpj-validator
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Build shared package and generate Prisma Client

**Important**: The shared package must be built and Prisma Client must be generated before running the application or migrations:

```bash
# Generate Prisma Client
pnpm generate
# Build the shared package
pnpm  build

```

### 4. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
# Application
NODE_ENV=development
VALIDATOR_PORT=3000

# Database (for local development, use localhost)
PG_USERNAME=postgres
PG_PASSWORD=postgres
PG_DATABASE=validator
PG_PORT=5432
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/validator

# Redis (for local development, use localhost)
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Note**: When running inside Docker, the `docker-compose.yml` will automatically override `DATABASE_URL` to use `postgres:5432` and `REDIS_HOST` to use `redis`. For local development, use `localhost` for both.

### 5. Start infrastructure with Docker

```bash
# Start all services (PostgreSQL, Redis, run migrations, and start API)
docker-compose up -d

# Or start only infrastructure (PostgreSQL and Redis)
docker-compose up -d postgres redis

# Run migrations manually (if needed)
docker-compose up migration
```

**Note**: When using Docker, the Dockerfile automatically builds the shared package and generates the Prisma Client during image build. For local development, make sure you've completed step 3 before starting services.

### 6. Start the application

```bash
# Development mode (if not using Docker)
pnpm start:dev

# Or only the validator service
pnpm --filter @neoway/validator start:dev
```

**Note**: When using `docker-compose up -d`, the migration service will automatically run before the validator service starts, ensuring the database is ready.

## Using Docker Compose

To start the entire application with Docker:

```bash
# Start all services (PostgreSQL, Redis, migrations, and API)
docker-compose up -d

# View logs
docker-compose logs -f validator

# View migration logs
docker-compose logs migration

# Restart only the API service
docker-compose restart validator

# Run migrations manually (if needed)
docker-compose up migration
```

## Access

- **API**: `http://localhost:3000`
- **Scalar Documentation**: `http://localhost:3000/docs`
- **Status**: `http://localhost:3000/status`

## API Endpoints

### Status

- `GET /status` - Returns server uptime and total query count since startup
  - Response includes: `status`, `timestamp`, `uptime` (seconds), `queryCount`

### Documents (CPF/CNPJ)

- `POST /documents` - Create a new document
- `GET /documents` - List documents with filters, sorting, and pagination
- `GET /documents/:id` - Get document by ID
- `GET /documents/validate/:number` - Validate and get document by number
- `PATCH /documents/:id` - Update document
- `PATCH /documents/:id/blocklist` - Toggle blocklist status
- `DELETE /documents/:id` - Delete document

### Query Parameters (GET /documents)

- `number` - Filter by number (partial match)
- `type` - Filter by type (CPF or CNPJ)
- `blocklist` - Filter by blocklist status (true/false)
- `sortBy` - Field to sort by (createdAt, updatedAt, number, type)
- `sortOrder` - Sort order (asc, desc)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

### Request Examples

#### Create document

```bash
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{"number": "11144477735"}'
```

#### List documents with filters

```bash
curl "http://localhost:3000/documents?type=CPF&blocklist=false&page=1&limit=10&sortBy=createdAt&sortOrder=desc"
```

#### Validate document

```bash
curl http://localhost:3000/documents/validate/11144477735
```

#### Toggle blocklist

```bash
curl -X PATCH http://localhost:3000/documents/{id}/blocklist
```

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests for a specific package
pnpm --filter @neoway/validator test
```

## Project Structure

```
├── packages/
│   ├── validator/                 # Main service (NestJS)
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── documents/    # Documents module (CPF/CNPJ)
│   │   │   │   ├── health/       # Health check module
│   │   │   │   ├── prisma/       # Prisma module
│   │   │   │   └── query-counter/# Query counter (uses Redis cache)
│   │   │   ├── config/           # Configuration
│   │   │   ├── filters/          # Exception filters
│   │   │   └── main.ts           # Entry point
│   │   └── prisma/
│   │       └── schema.prisma     # Database schema
│   └── shared/                   # Shared package
│       └── src/
│           ├── config/           # Shared configurations
│           ├── filters/          # Shared filters
│           └── utils/            # Utilities (CPF/CNPJ validation)
├── docker-compose.yml            # Docker configuration
├── Dockerfile.dev                # Dockerfile for development
└── README.md
```

## CPF/CNPJ Validation

The application implements full CPF/CNPJ validation by calculating verifier digits:

- **CPF**: Validates both verifier digits using the official algorithm
- **CNPJ**: Validates both verifier digits using the official algorithm
- Accepts documents with or without formatting (dots, dashes, slashes)
- Rejects documents with all digits equal

## Development

### Useful commands

```bash
# Build shared package (required before other operations)
pnpm --filter @neoway/shared build

# Generate Prisma client (required after building shared)
pnpm --filter @neoway/validator generate

# Or generate for all packages
pnpm generate

# Create new migration
pnpm --filter @neoway/validator migrate:dev

# Open Prisma Studio (visual database interface)
pnpm --filter @neoway/validator studio

# Build project
pnpm build

# Lint
pnpm lint

# Format
pnpm format
```

### Adding a new module

1. Build the shared package: `pnpm --filter @neoway/shared build`
2. Generate Prisma Client: `pnpm --filter @neoway/validator generate`
3. Create folder structure in `packages/validator/src/modules/`
4. Create module, controller, service, and DTOs
5. Import module in `app.module.ts`

## Technologies Used

- **NestJS** - Node.js Framework
- **Prisma** - ORM for PostgreSQL
- **PostgreSQL** - Relational database
- **Redis** - Cache (used for query counter and distributed caching)
- **Vitest** - Testing framework
- **Scalar** - API Documentation
- **Docker** - Containerization
- **TypeScript** - Programming language

## Important Notes

- The `/status` route returns uptime in seconds since server startup
- All query operations increment the query counter (stored in Redis)
- The query counter and uptime are reset on each server startup
- Documents are stored without formatting (numbers only)
- Formatting is applied only in the API response
- Redis is used for distributed caching and query counter storage

## Redis Usage

The application uses Redis for:
- **Query Counter**: Stores the total number of queries since the current server instance started
- **Start Time**: Stores the server initialization timestamp (reset on each startup)
- **Distributed Caching**: Enables cache sharing across multiple application instances

The query counter and uptime are reset when the server starts, providing metrics for the current server session.

## License

This project was developed for the Neoway technical test.
