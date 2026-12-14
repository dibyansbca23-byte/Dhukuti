# Dhukuti — Build Progress

## Step 0: Setup
- Scaffolded `dhukuti-frontend` (React 18 + Vite) and `dhukuti-backend` (Laravel 13 on PHP 8.4).
- Created folder structure: `src/pages`, `src/components`, `src/api`, `src/lib` (`money.js`, `date.js`, `emi.js`, `scorer.js`), `src/data` (`seed.js`), `src/context` (`AuthContext.jsx`, `ThemeContext.jsx`), and `src/styles` (`theme.css`).
- Installed React Router, React Bootstrap, Bootstrap, React Hook Form, TanStack Query, Axios, Chart.js, and `react-chartjs-2`.
- Configured Google Fonts (`Inter` and `Noto Sans`) and global CSS variables for light/dark themes, deep teal accent, semantic status colours, radii, shadows, and print rules.
- Simplifications noted: BS dates are stored alongside AD dates in demo data with a helper converter covering 2080–2084 BS (`src/lib/date.js`).
- Verified `npm run build` and `vite` dev server start cleanly with zero errors.
