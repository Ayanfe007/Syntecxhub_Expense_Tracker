import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ---------------------------------------------------------------------------
// MOCK API  (requirement: "Use useEffect to fetch and display data from a mock API")
//
// In a real company the frontend talks to a separate backend (Node/Express,
// Django, Spring, ...). To simulate that here WITHOUT installing extra tools,
// we add a tiny middleware to Vite's dev server.
//
// From the app's point of view this is indistinguishable from a real API:
// the app performs a real fetch() over HTTP to GET /api/expenses.
// ---------------------------------------------------------------------------

const SEED_EXPENSES = [
  { id: 'seed-1', description: 'Lunch at buka',        amount: 2500,  category: 'Food',         date: '2026-08-25' },
  { id: 'seed-2', description: 'Danfo to work',        amount: 700,   category: 'Transport',    date: '2026-08-25' },
  { id: 'seed-3', description: 'Data bundle (1.5GB)',  amount: 1000,  category: 'Utilities',    date: '2026-08-24' },
  { id: 'seed-4', description: 'Cinema tickets',       amount: 4500,  category: 'Entertainment',date: '2026-08-23' },
  { id: 'seed-5', description: 'Weekly groceries',     amount: 12000, category: 'Food',         date: '2026-08-22' },
  { id: 'seed-6', description: 'Pharmacy - malaria meds', amount: 3800, category: 'Health',     date: '2026-08-21' },
]

export default defineConfig({
  // Allow preview/forwarded hosts to reach the dev server (dev convenience).
  server: {
    allowedHosts: true,
  },
  plugins: [
    react(),
    {
      name: 'mock-expense-api',
      configureServer(server) {
        server.middlewares.use('/api/expenses', (req, res, next) => {
          // Only answer GET requests; anything else falls through to Vite.
          if (req.method !== 'GET') return next()

          // Simulated network latency so the loading state is actually visible.
          setTimeout(() => {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(SEED_EXPENSES))
          }, 700)
        })
      },
    },
  ],
})
