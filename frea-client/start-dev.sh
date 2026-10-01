#!/bin/bash

echo "🚀 Starting FREA Frontend on port 3004..."

if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🌐 Starting development server on port 3004..."
npm run dev
