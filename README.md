# Frea App

A comprehensive real estate investment analysis platform built with Next.js frontend and NestJS backend.

## 🏗️ Project Structure

```
frea-app/
├── frea-client/          # Next.js frontend application
├── frea-v3/             # NestJS backend API
├── docker-compose.yml   # Docker orchestration
├── docker-dev.sh        # Development helper script
└── env.example          # Environment variables template
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for local development)
- Git

### Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/romanmmmelnyk/frea-app.git
   cd frea-app
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your actual API keys and configuration
   ```

3. **Start the development environment**
   ```bash
   chmod +x docker-dev.sh
   ./docker-dev.sh start
   ```

4. **Access your applications**
   - Frontend: http://localhost:3004
   - Backend API: http://localhost:3000
   - Database: localhost:5432

### Local Development

1. **Install dependencies**
   ```bash
   # Backend
   cd frea-v3
   npm install
   
   # Frontend
   cd ../frea-client
   npm install
   ```

2. **Set up the database**
   ```bash
   cd frea-v3
   npm run prisma:generate
   npm run migration:dev
   ```

3. **Start services**
   ```bash
   # Backend (in frea-v3 directory)
   npm run start:dev
   
   # Frontend (in frea-client directory)
   npm run dev
   ```

## 🐳 Docker Commands

Use the helper script for common operations:

```bash
./docker-dev.sh start    # Start all services
./docker-dev.sh stop     # Stop all services
./docker-dev.sh restart  # Restart all services
./docker-dev.sh logs     # View logs
./docker-dev.sh clean    # Clean up resources
./docker-dev.sh build    # Build images
```

Or use Docker Compose directly:

```bash
docker-compose up -d     # Start services
docker-compose down      # Stop services
docker-compose logs -f   # View logs
```

## 🔧 Configuration

### Environment Variables

Copy `env.example` to `.env` and configure:

- **Database**: PostgreSQL connection string
- **JWT**: Secret key for authentication
- **Google OAuth**: Client ID and secret for authentication
- **Anthropic AI**: API key for AI features

### Ports

- Frontend: 3004
- Backend API: 3000
- PostgreSQL: 5432

## 📱 Features

### Frontend (frea-client)
- Modern React 19 + Next.js 15
- Tailwind CSS for styling
- Authentication system
- Chat interface
- Property analysis tools
- Google Maps integration

### Backend (frea-v3)
- NestJS framework
- Prisma ORM with PostgreSQL
- JWT authentication
- Google OAuth integration
- AI-powered analysis
- Property data processing
- Crime data integration

## 🗄️ Database

The application uses PostgreSQL with Prisma ORM. The database is automatically initialized with the required schema when using Docker.

## 🧪 Development

### Code Quality
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety

### Testing
```bash
# Backend tests
cd frea-v3
npm run test

# Frontend tests
cd frea-client
npm run test
```

## 📚 Documentation

- [Frontend README](./frea-client/README.md)
- [Backend README](./frea-v3/README.md)
- [Authentication System](./frea-client/src/lib/AUTH_README.md)
- [Chat System](./frea-client/CHAT_SYSTEM_README.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is private and proprietary.

## 🆘 Support

For support and questions, please open an issue in the GitHub repository.
