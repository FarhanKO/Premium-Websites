# Stack

| Part | Tool | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19 | Pages, API and admin in one project, rendered on the server |
| Language | TypeScript | Mistakes are caught before the site runs |
| Styling | Tailwind CSS 4 | One set of design tokens per brand |
| Animation | Motion, Lenis | Interface animation and smooth scrolling |
| 3D | Three.js, React Three Fiber | Lamps, the tablecloth and the ring of room photographs |
| Browser state | Zustand | Cart, wishlist and interface state |
| Database | libSQL (SQLite) | A single file with no database server to run, and a hosted option |
| Email | Nodemailer | Works with any SMTP provider |
| Tests | Playwright, axe | Real browser tests and accessibility checks |
| Checks | GitHub Actions, ESLint | Lint, types, build and tests |

Payments and sign-in use no extra packages: the gateways are called over HTTPS or HTTP with `fetch`, and passwords use Node's own `crypto`.

## What each website adds

- **Hotel:** Three.js with drei, and a film exported as image frames so that scrolling moves the camera
- **Restaurant:** a custom shader for the cloth, and class-variance-authority for button styles
- **Lamp store:** Three.js with drei, with lampshades built by spinning a 2D outline
- **Skincare store and handbag store:** nothing extra, and no 3D

Exact versions are in each website's `package.json` and `package-lock.json`.
