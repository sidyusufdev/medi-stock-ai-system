# Technology Stack

- Language: TypeScript, JSX/TSX; Node.js runtime.
- Framework: Next.js 16.2.6 App Router; React 19.
- Package manager: pnpm, lockfile present.
- Persistence: PostgreSQL via `pg` 8.22 and Drizzle ORM 0.45.
- Authentication: Better Auth 1.6.
- Styling: Tailwind CSS 4.2, PostCSS, `tw-animate-css`.
- UI: Base UI React, local shadcn-style components, CVA, Lucide icons.
- Browser testing: Playwright Test 1.65.2.
- Other runtime libraries: Vercel Analytics 1.6.1, AI SDK 7.0.29, QRCode 1.5.4, JsBarcode 3.12.3.
- Compiler: TypeScript 5.7.3; target/runtime version is not constrained by an `engines` declaration in `package.json`.
- Build and runtime commands: `pnpm dev`, `pnpm build`, `pnpm start`.
- Validation scripts: `pnpm test:e2e`; `pnpm lint` is declared but ESLint is not listed in the inspected manifest.
- Configuration is environment-driven for `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_AUTH_URL`.

No separate backend service, queue, cache, or external persistence adapter is present in the inspected source tree.
