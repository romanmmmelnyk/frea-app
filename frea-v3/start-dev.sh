#!/bin/bash

echo "🚀 Starting FREA Backend on port 3000..."

if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🌐 Starting development server on port 3000..."
npm run start:dev
