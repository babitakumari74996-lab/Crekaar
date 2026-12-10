# Called - Next.js Template

## Site is Running
**URL:** http://localhost:3000

The Next.js development server is running with Turbopack on port 3000.

## Fix Applied
package.json scripts updated to use `npx next` instead of bare `next`:
- "dev": "npx next dev"
- "build": "npx next build"  
- "start": "npx next start"

This fixes the "'next' is not recognized" error when running npm scripts.

## Available Scripts
- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint code
- `npm run typecheck` - Type-check with tsc

## Project Structure
- src/app/ - Next.js 16 app router
- src/components/ - React components
- src/lib/ - Utilities and configs
- drizzle/ - Database schema and migrations
- public/ - Static assets

## Tech Stack
- Next.js 16.5.1 with Turbopack
- React 19, TypeScript
- Tailwind CSS v4
- Drizzle ORM + PostgreSQL
- Shadcn/ui components
- Zod validation
- Zustand state management
- Three.js 3D graphics
- Razorpay payment integration
- next/font optimization
- Security headers (CSP, X-Content-Type-Options, etc.)