# 💰 Expense Tracker — SyntecxHub Internship Project

A responsive **Expense Tracker** built with **React (Vite)** for the SyntecxHub Web Development internship.
It fetches data from a **mock API**, lets you add / delete / search / filter expenses, and shows live summary statistics.

> This project covers every requirement in the brief:
> `useState` (form inputs + expenses) · `useEffect` (fetch from mock API) · `useRef` (focus management) · `useMemo` & `useCallback` (performance) · responsive styling

---

## ✨ Features

| Feature | How it's done |
|---|---|
| Add an expense (description, amount, category) | `useState` controlled form inputs + validation |
| Fetch & display data from a mock API | `useEffect` + `fetch('/api/expenses')` with loading & error states |
| Auto-focus on the description field | `useRef` (on load *and* after each successful add) |
| Delete an expense | callback passed down to `ExpenseItem` |
| Live search + category filter | `useMemo`-cached filtering |
| Summary cards (total, count, average, biggest) | `useMemo`-cached calculations |
| Performance optimization | `useCallback` + `React.memo` — list items don't re-render on every keystroke |
| Responsive layout | CSS Grid + media queries (1 column on mobile) |

---

## 🚀 Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

Other commands:

```bash
npm run build   # production build -> dist/
npm run preview # preview the production build locally
```

**Requires Node.js 18+** (tested on Node 20).

---

## 🗂 Project structure

```
Syntecxhub_Expense_Tracker/
├── index.html                 # entry HTML
├── vite.config.js             # Vite config + the MOCK API middleware
├── src/
│   ├── main.jsx               # React entry point
│   ├── App.jsx                # owns ALL state, all 5 hooks live here
│   ├── shared.js              # shared constants + currency formatter
│   ├── api/
│   │   └── expenseApi.js      # the only file that talks to the API
│   ├── components/
│   │   ├── ExpenseForm.jsx    # controlled form + validation (useState)
│   │   ├── ExpenseList.jsx    # memoized list
│   │   ├── ExpenseItem.jsx    # one row (memoized)
│   │   ├── SummaryCards.jsx   # stat cards (pure presentation)
│   │   └── FilterBar.jsx      # search + category dropdown
│   └── index.css              # all styling (responsive)
```

---

## 🧠 How the mock API works

The brief says *"use `useEffect` to fetch and display data from a mock API"*.
Instead of installing `json-server`, a tiny middleware inside `vite.config.js` simulates a backend:

- The app performs a **real** `fetch('/api/expenses')` over HTTP — identical to talking to a real server.
- The middleware replies with seed data after **700 ms** of artificial latency, so the loading state is visible.
- To point the app at a real backend later, change **one line** (`API_URL` in `src/api/expenseApi.js`).

---

## 📚 The 5 hooks — quick reference

| Hook | What it does | Where we use it |
|---|---|---|
| `useState` | Data that triggers re-render when changed | `expenses`, form fields, loading, error, search, filter |
| `useEffect` | Runs side effects *after* render | Fetching from the mock API (with cleanup + retry) |
| `useRef` | Mutable value that survives renders **without** re-rendering | Reference to the description `<input>` for `.focus()` |
| `useMemo` | Caches the result of a computation until dependencies change | Filtered list + summary stats |
| `useCallback` | Caches a *function* so its identity is stable | `handleAddExpense`, `handleDeleteExpense` (pair with `React.memo`) |

**Why `useCallback` + `React.memo` together?** `React.memo(ExpenseList)` skips re-rendering when props don't change. But if `onDelete` were recreated on every render, the prop *would* change and memo would be useless. `useCallback` makes the function identity stable → the memo actually works. Verify with React DevTools → Profiler.

---

## 🛡️ Security notes (analyst's eye)

Read **[SECURITY_NOTES.md](./SECURITY_NOTES.md)** — it covers XSS (with a hands-on test), input validation, trusting API data, client-side storage risks, dependency audits, and how a real attacker would approach this app. There's also **[EXERCISES.md](./EXERCISES.md)** with 8 graded exercises (answers included).

---

## ✅ Submission checklist

1. **GitHub repository** (exact name): `Syntecxhub_Expense_Tracker`
   ```bash
   git init
   git add .
   git commit -m "Expense Tracker - SyntecxHub internship project"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/Syntecxhub_Expense_Tracker.git
   git push -u origin main
   ```
2. **README** (this file) stays in the repo root.
3. **LinkedIn post**: share what you built, mention **@Syntecxhub**.
4. Submit via the official **Submission Form**.

---

*Built with React 19 + Vite 6. Data served by an in-dev-server mock API.*
