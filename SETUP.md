# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your database credentials.

3. **Create Database**
   ```bash
   createdb taskmanagement
   ```
   Or using psql:
   ```sql
   CREATE DATABASE taskmanagement;
   ```

4. **Run the Application**
   ```bash
   npm run dev
   ```

5. **Access API Documentation**
   - Swagger UI: http://localhost:4000/api-docs
   - Health Check: http://localhost:4000/health

## Database Setup

### PostgreSQL Installation

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download and install from https://www.postgresql.org/download/windows/

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE taskmanagement;

# Create user (optional)
CREATE USER taskuser WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE taskmanagement TO taskuser;

# Exit
\q
```

## Environment Variables

Required environment variables in `.env`:

```env
NODE_ENV=development
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=yourpassword
DB_DATABASE=taskmanagement
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
JWT_REFRESH_EXPIRES_IN=30d
APP_URL=http://localhost:4000
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

## Building for Production

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## Troubleshooting

### Port Already in Use
Change `PORT` in `.env` or kill the process:
```bash
# Find process using port 4000
lsof -ti:4000

# Kill it
kill -9 $(lsof -ti:4000)
```

### Database Connection Failed
1. Verify PostgreSQL is running
2. Check database credentials in `.env`
3. Ensure database exists
4. Check firewall settings

### TypeORM Synchronize
In development, `synchronize: true` automatically creates/updates tables.
For production, use migrations:
```bash
npm run migration:generate -- -n InitialMigration
npm run migration:run
```

## VS Code Setup

1. Install recommended extensions:
   - ESLint
   - Prettier
   - TypeScript and JavaScript Language Features

2. Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

## Git Setup

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Task Management API"

# Add remote repository
git remote add origin <your-repo-url>

# Push to GitHub
git push -u origin main
```

