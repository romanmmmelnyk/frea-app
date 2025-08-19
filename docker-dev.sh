#!/bin/bash

# Docker development script for Frea App
# Usage: ./docker-dev.sh [start|stop|restart|logs|clean]

set -e

COMPOSE_FILE="docker-compose.yml"

case "$1" in
  start)
    echo "🚀 Starting Frea App development environment..."
    docker-compose -f $COMPOSE_FILE up -d
    echo "✅ Services started successfully!"
    echo "📱 Frontend: http://localhost:3004"
    echo "🔧 Backend API: http://localhost:3000"
    echo "🗄️  Database: localhost:5432"
    echo ""
    echo "📋 View logs: ./docker-dev.sh logs"
    echo "🛑 Stop services: ./docker-dev.sh stop"
    ;;
  stop)
    echo "🛑 Stopping Frea App development environment..."
    docker-compose -f $COMPOSE_FILE down
    echo "✅ Services stopped successfully!"
    ;;
  restart)
    echo "🔄 Restarting Frea App development environment..."
    docker-compose -f $COMPOSE_FILE down
    docker-compose -f $COMPOSE_FILE up -d
    echo "✅ Services restarted successfully!"
    ;;
  logs)
    echo "📋 Showing logs for all services..."
    docker-compose -f $COMPOSE_FILE logs -f
    ;;
  clean)
    echo "🧹 Cleaning up Docker resources..."
    docker-compose -f $COMPOSE_FILE down -v --remove-orphans
    docker system prune -f
    echo "✅ Cleanup completed!"
    ;;
  build)
    echo "🔨 Building Docker images..."
    docker-compose -f $COMPOSE_FILE build --no-cache
    echo "✅ Images built successfully!"
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|logs|clean|build}"
    echo ""
    echo "Commands:"
    echo "  start   - Start all services"
    echo "  stop    - Stop all services"
    echo "  restart - Restart all services"
    echo "  logs    - Show logs for all services"
    echo "  clean   - Clean up Docker resources"
    echo "  build   - Build Docker images"
    exit 1
    ;;
esac
