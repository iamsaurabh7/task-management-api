# Task Management API

✅ **Production-Ready Multi-User Task Management System**

Built with NestJS, TypeScript, and Nx monorepo architecture. Features JWT authentication, role-based access control, comprehensive analytics, and full production deployment support.

**Status**: 95% Complete (Core features implemented, unit tests pending)

## 🚀 Features

### Core Functionality
- **Authentication & Authorization**
  - JWT-based authentication with refresh tokens
  - Role-based access control (USER/ADMIN roles)
  - Secure password hashing with bcrypt
  - Protected routes with Guards

- **Task Management**
  - Complete CRUD operations
  - Task status tracking (TODO, IN_PROGRESS, DONE)
  - Priority levels (LOW, MEDIUM, HIGH)
  - Due date management
  - Task tagging system
  - Ownership validation

- **Analytics Dashboard** (Admin Only)
  - Task distribution by status/priority
  - Average completion time metrics
  - Per-user task statistics
  - Productivity tracking
  - 30-day trend analysis

- **Production Features**
  - Rate limiting (100 requests/minute)
  - Global error handling
  - Request/Response logging
  - Input validation with DTOs
  - Swagger API documentation
  - Docker support
  - Health checks
  - CORS configuration

## 📋 Prerequisites

- Node.js (v18+ recommended)
- npm or yarn
- MongoDB or Azure Cosmos DB
- Docker & Docker Compose (optional)

## 🛠️ Tech Stack

- **Framework**: NestJS v9+
- **Language**: TypeScript v5+
- **Database**: MongoDB/Azure Cosmos DB with Mongoose
- **Authentication**: Passport + JWT
- **Architecture**: Nx Monorepo
- **Testing**: Jest
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker

## 🏗️ Project Structure

```
task-management-api/
├── apps/
│   └── api/                    # Main NestJS application
│       ├── src/
│       │   ├── app/
│       │   │   └── app.module.ts  # Root module
│       │   └── main.ts            # Application bootstrap
│       └── project.json
├── libs/
│   ├── auth/                   # Authentication module
│   ├── models/                 # Shared DTOs, schemas, enums
│   ├── data-access/            # Database layer & repositories
│   ├── tasks/                  # Tasks management module
│   ├── users/                  # Users management module
│   ├── analytics/              # Analytics module
│   └── utils/                  # Common utilities & helpers
├── docker/
│   ├── Dockerfile              # Production Docker image
│   └── docker-compose.yml      # Full stack configuration
├── getEnv.js                   # Environment configuration
├── .env.example                # Environment variables template
├── REQUIREMENTS.md             # Complete project documentation
└── README.md                   # This file
```

## 🚀 Quick Start

### 1. Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd task-management-api

# Install dependencies
npm install
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# Key variables:
# - DATABASE_URL=mongodb://localhost:27017/task-management
# - JWT_SECRET=your-super-secret-key
# - JWT_EXPIRES_IN=3600s
```

### 3. Start Development Server

```bash
# Using Nx (recommended)
npx nx serve api

# Using npm scripts
npm run start:dev

# Using Docker Compose (includes MongoDB)
docker-compose up
```

**Access Points:**
- API: `http://localhost:3000/api`
- Swagger Docs: `http://localhost:3000/api-docs`
- Health Check: `http://localhost:3000/api/health`

## 📚 API Documentation

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login with credentials | Public |
| POST | `/refresh` | Refresh access token | Public |
| POST | `/logout` | Logout user | Authenticated |
| GET | `/profile` | Get current user | Authenticated |

### Task Management Endpoints (`/api/tasks`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | Get all tasks (filtered) | Authenticated |
| POST | `/` | Create new task | Authenticated |
| GET | `/my` | Get my tasks | Authenticated |
| GET | `/overdue` | Get overdue tasks | Authenticated |
| GET | `/stats` | Get task statistics | Authenticated |
| GET | `/:id` | Get task by ID | Owner/Admin |
| PUT | `/:id` | Update task | Owner/Admin |
| POST | `/:id/complete` | Mark as complete | Owner/Admin |
| DELETE | `/:id` | Delete task | Owner/Admin |

### User Management Endpoints (`/api/users`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | Get all users | Admin |
| GET | `/me` | Get current user | Authenticated |
| PUT | `/me` | Update profile | Authenticated |
| POST | `/change-password` | Change password | Authenticated |
| POST | `/:id/promote` | Promote to admin | Admin |

### Analytics Endpoints (`/api/analytics`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/tasks` | Task analytics | Admin |
| GET | `/dashboard` | Dashboard stats | Admin |
| GET | `/user/me` | My analytics | Authenticated |
| GET | `/user/:id` | User analytics | Admin |

## 🐳 Docker Deployment

### Build and Run

```bash
# Build Docker image
docker build -t task-management-api .

# Run container
docker run -p 3000:3000 --env-file .env task-management-api
```

### Using Docker Compose

```bash
# Start all services (API, MongoDB, Redis)
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:cov

# Run specific module tests
npx nx test auth
npx nx test tasks
npx nx test analytics

# Run e2e tests
npm run test:e2e
```

## 📦 Building for Production

```bash
# Build the application
npx nx build api

# Build with npm
npm run build

# Run production build
node dist/apps/api/main.js
```

## 🔧 Development Commands

```bash
# Generate new library
npx nx g @nx/nest:library <library-name>

# Generate new service
npx nx g @nestjs/schematics:service <service-name>

# Check project graph
npx nx graph

# Format code
npm run format

# Lint code
npm run lint

# Check affected projects
npx nx affected:test
```

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT tokens with 1-hour expiry
- Refresh tokens for seamless auth
- Rate limiting (100 req/min)
- Input validation on all endpoints
- SQL/NoSQL injection prevention
- CORS configuration
- Helmet.js security headers
- Non-root Docker user

## 📝 Environment Variables

See `.env.example` for complete list. Key variables:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=mongodb://localhost:27017/task-management

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=3600s
BCRYPT_ROUNDS=10

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=100

# Swagger
SWAGGER_ENABLED=true
SWAGGER_PATH=api-docs
```

## 🎯 API Usage Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Create Task
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Complete project",
    "description": "Finish the API",
    "priority": "HIGH",
    "dueDate": "2024-12-31"
  }'
```

## 📊 Project Status

| Feature | Status | Completion |
|---------|--------|------------|
| Core API | ✅ Complete | 100% |
| Authentication | ✅ Complete | 100% |
| Task Management | ✅ Complete | 100% |
| Analytics | ✅ Complete | 100% |
| Documentation | ✅ Complete | 100% |
| Docker Setup | ✅ Complete | 100% |
| Unit Tests | ⏳ Pending | 20% |
| CI/CD Pipeline | ⏳ Pending | 0% |

## 📚 Additional Resources

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Complete project requirements and implementation details
- [Swagger Docs](http://localhost:3000/api-docs) - Interactive API documentation
- [NestJS Documentation](https://docs.nestjs.com)
- [Nx Documentation](https://nx.dev)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

**Built with ❤️ using NestJS, TypeScript, and Nx**