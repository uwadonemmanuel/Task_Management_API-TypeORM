# Task Management API - TypeORM

Professional task management system with team collaboration, built with Node.js, Express, PostgreSQL, and TypeORM.

## 🎯 Features

- ✅ User authentication & authorization (JWT)
- ✅ Task CRUD with advanced filtering
- ✅ Team/workspace management
- ✅ Role-based access control (Owner, Admin, Member)
- ✅ Task assignment & comments
- ✅ File attachments support
- ✅ Activity tracking
- ✅ Search & pagination
- ✅ Swagger API documentation

## 📁 Project Structure

```
task-management-api/
├── src/
│   ├── config/
│   │   └── database.ts
│   ├── controllers/
│   │   ├── AuthController.ts
│   │   ├── TaskController.ts
│   │   ├── TeamController.ts
│   │   └── UserController.ts
│   ├── entities/
│   │   ├── User.ts
│   │   ├── Task.ts
│   │   ├── Team.ts
│   │   ├── TeamMember.ts
│   │   ├── Comment.ts
│   │   └── Activity.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── rbac.ts
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── task.routes.ts
│   │   ├── team.routes.ts
│   │   └── user.routes.ts
│   ├── services/
│   │   ├── AuthService.ts
│   │   ├── TaskService.ts
│   │   └── TeamService.ts
│   ├── utils/
│   │   └── validators.ts
│   └── app.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## 🛠️ Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- TypeScript
- npm or yarn

### Setup Steps

```bash
# Clone and install
git clone <repository>
cd task-management-api
npm install

# Create .env file
cp .env.example .env

# Update database credentials in .env
# DB_HOST=localhost
# DB_PORT=5432
# DB_USERNAME=postgres
# DB_PASSWORD=yourpassword
# DB_DATABASE=taskmanagement

# Create PostgreSQL database
createdb taskmanagement

# Run migrations (or use synchronize in development)
npm run migration:run

# Start development server
npm run dev
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server
NODE_ENV=development
PORT=4000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=yourpassword
DB_DATABASE=taskmanagement

# JWT
JWT_SECRET=your-jwt-secret-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production
JWT_REFRESH_EXPIRES_IN=30d

# App
APP_URL=http://localhost:4000

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

## 📋 API Endpoints

### Authentication

```
POST   /api/auth/register        - Register new user
POST   /api/auth/login           - Login user
POST   /api/auth/refresh         - Refresh token
GET    /api/auth/me              - Get current user
```

### Tasks

```
GET    /api/tasks                - Get all tasks (with filters)
GET    /api/tasks/:id            - Get task by ID
POST   /api/tasks                - Create new task
PUT    /api/tasks/:id            - Update task
DELETE /api/tasks/:id            - Delete task
POST   /api/tasks/:id/comments  - Add comment to task
```

**Query Parameters for GET /api/tasks:**
- `status` - Filter by status (todo, in_progress, review, done)
- `priority` - Filter by priority (low, medium, high, urgent)
- `assigneeId` - Filter by assignee
- `teamId` - Filter by team
- `creatorId` - Filter by creator
- `search` - Search in title and description
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

### Teams

```
GET    /api/teams                        - Get all teams
GET    /api/teams/:id                    - Get team by ID
POST   /api/teams                        - Create new team
PUT    /api/teams/:id                    - Update team (Admin+)
DELETE /api/teams/:id                    - Delete team (Owner only)
POST   /api/teams/:id/members            - Add member to team (Admin+)
DELETE /api/teams/:id/members/:userId    - Remove member (Admin+)
PUT    /api/teams/:id/members/:userId/role - Update member role (Owner only)
```

### Users

```
GET    /api/users                - Get all users
GET    /api/users/:id            - Get user by ID
PUT    /api/users/profile        - Update user profile
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

## 🚀 Deployment

```bash
# Build for production
npm run build

# Run production build
npm start
```

## 📚 API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:4000/api-docs`
- Health Check: `http://localhost:4000/health`

## 🔑 Role-Based Access Control

### Team Roles

- **Owner**: Full control, can delete team, change member roles
- **Admin**: Can add/remove members, update team details
- **Member**: Can view team and tasks

### Task Access

- Task creator and assignee always have access
- Team members have access to tasks in their teams
- Other users cannot access tasks

## 🛡️ Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation
- Error handling
- CORS enabled
- Helmet security headers

## 📝 Example Usage

### Register a User

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Create a Task

```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "priority": "high",
    "status": "todo"
  }'
```

### Create a Team

```bash
curl -X POST http://localhost:4000/api/teams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Development Team",
    "description": "Main development team"
  }'
```

## 🐛 Troubleshooting

### Database Connection Issues

1. Ensure PostgreSQL is running
2. Check database credentials in `.env`
3. Verify database exists: `createdb taskmanagement`

### Port Already in Use

Change the PORT in `.env` or kill the process using port 4000

### TypeORM Migration Issues

In development, `synchronize: true` automatically creates tables. For production, use migrations:

```bash
npm run migration:generate -- -n InitialMigration
npm run migration:run
```

## 📄 License

ISC

## 👤 Author

Senior Backend Developer  
Contact: talent@gmail.com

---

**Created with:** Node.js, Express, TypeScript, TypeORM, PostgreSQL

