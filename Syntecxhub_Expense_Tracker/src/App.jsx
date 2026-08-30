import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { fetchExpenses } from './api/expenseApi'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import ExpenseItem from './components/ExpenseItem'
import SummaryCards from './components/SummaryCards'
import FilterBar from './components/FilterBar'
import { CATEGORIES, formatMoney } from './shared'

// ===========================================================================
// App = the TOP of the component tree. It owns the source of truth (state)
// and passes data DOWN via props and events UP via callback props.
//
// This is React's "one-way data flow":
//   State lives here -> flows down to children as props
//   Children send events back UP -> state updates here -> re-render
//
// Layout of the tree:
//
//            App  (owns ALL state)
//           / | \   \
//  Summary  Form  FilterBar  ExpenseList
//   Cards                  /        \
//                    ExpenseItem  ExpenseItem ...
// ===========================================================================

export default function App() {
  // ---- useState: data that, when changed, re-renders the UI ---------------
  // Rule of thumb: if the screen should change when a value changes,
  // it belongs in state. A plain variable would change, but React
  // would never know to re-render.
  const [expenses, setExpenses] = useState([]) // the main data (from API)
  const [loading, setLoading] = useState(true) // are we fetching?
  const [error, setError] = useState(null) // fetch failure message, or null
  const [refreshKey, setRefreshKey] = useState(0) // bump to re-run fetch
  const [searchQuery, setSearchQuery] = useState('') // search box text
  const [categoryFilter, setCategoryFilter] = useState('all') // filter chip

  // ---- useRef: a value that survives renders WITHOUT re-rendering ---------
  // We use it to hold a reference to the description <input> DOM node.
  // Why do we need this? React owns the DOM - we can't call .focus()
  // during render. A ref is the official escape hatch for imperative
  // actions like "put the cursor here".
  const descriptionRef = useRef(null)

  // ---- useEffect: run side effects AFTER the render -----------------------
  // Side effect = anything outside "describing the UI": fetching data,
  // timers, subscriptions, saving to localStorage...
  //
  // Dependency array [refreshKey]:
  //   - []            -> runs once, after the FIRST render (mount)
  //   - [refreshKey]  -> re-runs whenever refreshKey changes
  //   - no array      -> runs after EVERY render (dangerous: infinite loop
  //                      if you also setState inside!)
  //
  // Why the `cancelled` flag? When the effect re-runs or the component
  // unmounts, the OLD fetch may still be in flight. If it resolves later
  // and calls setExpenses, we'd be updating an unmounted/stale component.
  // The cleanup function flips `cancelled` so stale results are ignored.
  useEffect(() => {
    let cancelled = false

    setLoading(true)
    setError(null)

    fetchExpenses()
      .then((data) => {
        if (!cancelled) {
          setExpenses(data) // <-- new state -> React re-renders with data
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message)
          setLoading(false)
        }
      })

    // Cleanup: runs before the next effect run (and on unmount).
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  // ---- useCallback: keep a STABLE function identity -----------------------
  // Every render creates new function objects. Without useCallback,
  // handleAddExpense would be a NEW function each render. ExpenseForm is
  // wrapped in React.memo (see ExpenseForm.jsx) which skips re-rendering
  // when props don't change - but a new function reference WOULD count as
  // a change, defeating the memo. useCallback fixes that: same function
  // object until the dependencies change (here: never, []).
  const handleAddExpense = useCallback((newExpense) => {
    setExpenses((prev) => [newExpense, ...prev]) // newest first
  }, [])

  const handleDeleteExpense = useCallback((id) => {
    // Functional update: we read `prev`, never the state variable itself.
    // Why? If two updates happen in the same render cycle, reading the
    // variable directly could use stale data. The function form is always safe.
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }, [])

  // ---- useMemo: cache expensive calculations ------------------------------
  // Filtering + summing runs on EVERY render if we just compute inline.
  // useMemo only recomputes when the dependencies actually change.
  // For a small list this is overkill - but for 10,000 expenses it's the
  // difference between smooth scrolling and a laggy app. Same pattern
  // real codebases use.
  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return expenses.filter((expense) => {
      const matchesCategory =
        categoryFilter === 'all' || expense.category === categoryFilter
      const matchesSearch =
        query === '' || expense.description.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [expenses, searchQuery, categoryFilter])

  // The summary stats depend only on the filtered list.
  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)
    const count = filteredExpenses.length
    const average = count === 0 ? 0 : total / count
    const biggest = filteredExpenses.reduce(
      (max, e) => (e.amount > max.amount ? e : max),
      { amount: 0 },
    )
    return { total, count, average, biggest }
  }, [filteredExpenses])

  // =========================================================================
  // RENDER: describe what the screen should look like for THIS state.
  // React compares with the previous render and updates only what changed.
  // =========================================================================
  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Expense Tracker</h1>
        <p>SyntecxHub Internship · React + mock API</p>
      </header>

      <main className="app-main">
        <SummaryCards stats={stats} />

        <div className="two-col">
          {/* Add-expense form. inputRef = the useRef from above,
              passed down so the form can focus the first field. */}
          <ExpenseForm onAdd={handleAddExpense} inputRef={descriptionRef} />

          <section className="list-panel">
            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
            />

            {/* Loading state */}
            {loading && (
              <p className="status" role="status">
                ⏳ Loading expenses from the API…
              </p>
            )}

            {/* Error state - and a retry button that re-triggers the fetch
                by bumping refreshKey (which re-runs the useEffect). */}
            {error && (
              <div className="error-box" role="alert">
                <p>⚠️ Could not load expenses: {error}</p>
                <button onClick={() => setRefreshKey((k) => k + 1)}>
                  ↻ Retry
                </button>
              </div>
            )}

            {!loading && !error && (
              <ExpenseList expenses={filteredExpenses} onDelete={handleDeleteExpense} />
            )}
          </section>
        </div>

        <p className="footnote">
          Shown total: {formatMoney(stats.total)} · {stats.count} entr
          {stats.count === 1 ? 'y' : 'ies'} match the current filter.
        </p>
      </main>

      <footer className="app-footer">
        Built with React · Data fetched from a mock API at <code>/api/expenses</code>
      </footer>
    </div>
  )
}
