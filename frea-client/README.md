# Frea Client

A Next.js application built with TypeScript, App Router, Tailwind CSS, and shadcn/ui.

## Features

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS v4** for styling
- **shadcn/ui** for UI components
- **ESLint** and **Prettier** for code quality
- **Design tokens** from design.json integrated with Tailwind

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Design System

This project uses design tokens from `design.json` that are automatically converted to CSS variables and made available to Tailwind CSS. You can use:

- **Colors**: `bg-[color:var(--color-brand-primary)]`
- **Border Radius**: `rounded-[var(--radius-2xl)]`
- **Shadows**: `shadow-[var(--shadow-md)]`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── app/           # Next.js App Router pages
├── components/    # React components
├── lib/          # Utility functions
└── styles/       # Global styles and tokens
```
