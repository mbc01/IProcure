# IProcure Web

The web application is a Next.js 16 / React 19 shell. It deliberately does not implement authentication or product-module data.

## Requirements and installation

Use Node.js 22.12+ and npm 10+. Install the lockfile exactly with `npm ci`. For dependency changes, use `npm install` to regenerate `package-lock.json`, then rerun `npm ci` to verify reproducibility.

## Commands

```bash
npm run dev        # local development server
npm run lint       # ESLint, warnings treated as failures
npm run typecheck  # strict TypeScript checking
npm test           # Vitest unit/component tests
npm run build      # production Next.js build
npm audit          # full dependency audit
npm audit --omit=dev # production dependency audit
```

Tailwind CSS v4 is integrated through `@tailwindcss/postcss`; `app/globals.css` imports Tailwind directly. Vitest uses JSDOM and React Testing Library to cover the application shell, navigation, placeholders, and API client success/error behavior. `NEXT_PUBLIC_API_BASE_URL` configures the backend API base URL and contains no credential. There are no accepted dependency-security exceptions; audit findings must be remediated before release.
