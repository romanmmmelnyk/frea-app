#!/bin/bash

echo "🚀 Starting FREA Frontend on port 3004..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the development server
echo "🌐 Starting development server on port 3004..."
npm run dev
