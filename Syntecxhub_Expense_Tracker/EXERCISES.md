# 🎯 Exercises — Expense Tracker (with answers)

> Goal: make sure you **understand** the code, not just that it runs.
> Do these in order. Level ★ = beginner, ★★ = comfortable, ★★★ = stretch.
> Try each exercise BEFORE reading the answer. No peeking! 😄

---

## Exercise 1 — Fix the bug (★)

**Task:** Add a new expense with an empty description. Nothing is added, and no error shows... wait, an error DOES show. OK, different one:
Add an expense, then click **Delete** on it. Everything works. Now delete **all** expenses and look at the summary cards.

**Question:** What does the "Biggest expense" card show when the list is empty? Does it show ₦0.00 or a dash (`—`)? Find the line in the code that decides this. Is it correct?

<details>
<summary>Answer</summary>

It shows `—` (a dash). In `SummaryCards.jsx` we render `count > 0 ? formatMoney(biggest.amount) : '—'`.
Yes, this is correct behavior — showing "₦0.00" as the *biggest* expense would be misleading.
The fix for this (guard against an empty list) is exactly why `count > 0` exists — and note the same guard is needed for `biggest.description`.

</details>

---

## Exercise 2 — Predict the re-renders (★★)

**Question:** You type the letter "a" in the search box. Which components re-render? List them in order (think parent → child).

<details>
<summary>Answer</summary>

`App` re-renders (its state `searchQuery` changed). Its children then re-render **unless** they're memoized and their props didn't change:

1. **App** — re-renders (state changed)
2. **SummaryCards** — re-renders (props changed: `stats` is recomputed inside `useMemo` because `filteredExpenses` changed — which changed because `searchQuery` changed)
3. **ExpenseForm** — re-renders... wait, is it memoized? No. So it re-renders, **but** since its props (`onAdd` via `useCallback`, `inputRef` ref object — stable) didn't change, nothing visible changes. Its internal `useState` values are untouched, so the form keeps its content.
4. **FilterBar** — re-renders (its props changed)
5. **ExpenseList** — memoized + `expenses` prop changed (new filtered array) → **re-renders**
6. **ExpenseItem** for each item — memoized; `expense` object and `onDelete` (stable `useCallback`) — if the item's data is unchanged, its `expense` prop is the same object reference → **skips re-render**.

The key insight: **memoization skips re-renders for unchanged data, but App and the non-memoized components still re-render.** Also note `ExpenseForm` re-rendering is harmless here because its own state (the typed text) lives *inside* it.

</details>

---

## Exercise 3 — The infinite loop (★★★)

**Question:** Look at this buggy code. Why does it crash the page (infinite loop)? What's the fix?

```jsx
useEffect(() => {
  setExpenses([]) // clear the list
}, [expenses])
```

<details>
<summary>Answer</summary>

`useEffect` runs **after render**, and `setExpenses([])` triggers a **new render**. On that new render, the effect runs again (because `expenses` is in the dependency array and the array reference changed: `[]` is a *new* array every time). `setExpenses([])` runs again... loop forever.

**Why does this happen even though the value is "the same"?** Because `[]` is a *new array object* each time. React compares dependencies with `Object.is` — a new object is never equal to the previous one, so the effect re-runs.

**The fix:** don't depend on the thing you're setting, or only set once:

```jsx
useEffect(() => {
  setExpenses([])
}, []) // runs once on mount
```

**Analyst angle:** This is a classic "state update during render/effect" bug. In interviews and code reviews, *"why would this effect loop?"* is a favorite question. The answer is always: **an effect that changes something it depends on.**

</details>

---

## Exercise 4 — Read the DevTools Profiler (★★)

**Task (hands-on, in your browser):**

1. Install **React DevTools** (browser extension — Firefox/Chrome).
2. Open the app, open DevTools → **Profiler** tab → click the red ● record button.
3. Type "food" into the search box, then click "Add expense".
4. Stop recording and look at the flame graph.

**Questions:**
- Did the `ExpenseItem` components re-render while you typed in the search box? (They shouldn't have — why?)
- Did `ExpenseForm` re-render? (It did — but why is that harmless?)
- Bonus: type slowly, one keystroke at a time, and watch the graph. How many renders does one keystroke produce?

<details>
<summary>Answer</summary>

- **ExpenseItem did not re-render** while typing: `React.memo` + stable `useCallback` → props didn't change. (If you see them re-render, double-check that `onDelete`/`handleAddExpense` are wrapped in `useCallback`.)
- **ExpenseForm did re-render** — it isn't memoized. Harmless because its own `useState` values (typed text, selected category) survive re-renders; React preserves state of a component as long as it stays in the same place in the tree.
- **One keystroke = one render of App** (plus its re-rendering children). With StrictMode in dev you may see double-renders of the *initial* mount — that's StrictMode, not a bug, and it doesn't happen in production builds.

</details>

---

## Exercise 5 — The XSS test (★★★)

**Task (hands-on — this is the security one!):**

1. Open the app in your browser.
2. In the **Description** field, paste this instead of normal text:

   ```
   <img src=x onerror="alert('pwned')">
   ```

3. Click **Add expense**. Watch what happens.

**Questions:**
- Did an alert pop up? (If yes — *big* problem. If no — good, and why not?)
- Now look at `ExpenseItem.jsx`. Which line of code is responsible for the protection?
- What would an attacker need to bypass it, and what's the React API that enables that bypass?

<details>
<summary>Answer</summary>

- **No alert should appear.** React escapes all text by default: `{expense.description}` is rendered as plain text, so the browser treats `<img...>` as literal characters, not HTML.
- The protection is in `ExpenseItem.jsx`: `{expense.description}` — rendered inside curly braces as text. No `dangerouslySetInnerHTML` anywhere.
- To bypass it, the developer would have to use **`dangerouslySetInnerHTML`** (React's raw-HTML API) — e.g. if someone "helpfully" renders user input as rich HTML. That's exactly the mistake the 2017 **Equifax-style XSS** and countless stored-XSS breaches came from.

**Analyst takeaway:** whenever you audit a React codebase, grep for `dangerouslySetInnerHTML`. If it's used with user input — that's a finding. Also: the app's *real* defenses aren't just React's escaping — our backend (if real) should also sanitize/validate, because React's escaping only protects the React-rendered DOM, not other consumers of the API.

</details>

---

## Exercise 6 — You're the pentester (★★★)

**Scenario:** You're hired to test this app as if it were a production bank app. The form calls `onAdd` with the user's data. You're told "the frontend validates everything, so we're safe."

**Tasks:**
1. Open DevTools → Console and run:
   ```js
   fetch('/api/expenses', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ description: 'x', amount: -500000, category: 'x' })
   }).then(r => r.json()).then(console.log)
   ```
   What happens? (The mock API only answers GET — but notice the question it raises.)
2. Change the amount input's `max` attribute to `9999999999` via DevTools and add an expense of 9,999,999,999. What stops it?
3. **Think:** if this were a real backend, why would "the frontend validates everything" be a dangerous statement?

<details>
<summary>Answer</summary>

1. The mock API returns the HTML index page (falls through to Vite) or 404 — because it only handles GET. But the **point** is: nothing at the network layer stopped your request. In a real app, the *server* must re-validate everything.
2. Our JS validation in `ExpenseForm.handleSubmit` rejects it (`amount > 1_000_000_000` → "unreasonably large"). The `max` attribute is just a UI hint — client-side only, trivially bypassed.
3. **"Frontend validation" is not security.** Anyone can open DevTools, write `fetch()` calls, or script a bot. Client-side checks exist for *user experience*; server-side checks exist for *security*. Defense in depth: validate on the client (UX), validate on the server (security), and never trust data crossing the trust boundary.

</details>

---

## Exercise 7 — Secure your GitHub (★★)

**Tasks:**
1. Run `npm audit` in the project. What does it report?
2. Look at the `.gitignore` — confirm `node_modules` is ignored. Why is this a security practice, not just convenience?
3. Open your GitHub repo settings → check that the repo is **private** while you work, then decide when to make it public.
4. Read GitHub's "dependabot" feature in the repo's Security tab. What does it watch for?

<details>
<summary>Answer</summary>

1. `npm audit` checks your dependency tree against known vulnerability databases (CVE). A clean result = no known vulnerable packages in the tree.
2. `node_modules` can contain thousands of files, some with different licenses or even malicious packages (see "dependency confusion" and typosquatting — e.g. `lodash` vs `lodahs`). Committing it bloats the repo and can ship secrets/binaries to the public. Never commit it.
3. Private while developing = your secrets (if any) and work-in-progress aren't public. Making the repo public for the submission is fine — just re-check for secrets first.
4. Dependabot watches the dependency manifest and opens PRs when a package has a known vulnerability — it's free continuous vulnerability scanning for your repo. As an analyst: **dependency hygiene is one of the biggest real-world attack surfaces** (see the `event-stream` and `ua-parser-js` supply-chain incidents).

</details>

---

## Exercise 8 — Big-O for interviews (★★★)

**Question:** `filteredExpenses` filters an array of *n* expenses. The search uses `String.prototype.toLowerCase()` + `includes()` per item. What's the time complexity of one filter pass? What happens to the app if the user has 1 million expenses and types 1 character per second?

<details>
<summary>Answer</summary>

One pass = **O(n)** per keystroke (`includes` is O(length of string) — effectively constant here). Typing one char/sec at 1M rows = ~1M string checks per second — browsers handle that fine. The real bottleneck at scale is *rendering* 1M DOM nodes, which is why real apps add **virtualization** (only render visible rows — libraries like `react-window`) and **debouncing** (wait ~200ms after the user stops typing before re-filtering). 

**Analyst angle:** same mental model as log analysis — a naive grep across a 10 GB log file is O(n) per query; that's why analysts learn `jq`, indexing, and streaming tools. Knowing complexity helps you reason about whether a tool will keep up with data volume.

</details>

---

## 🏁 When you finish

- [ ] All 8 exercises attempted (even if you peeked at a few answers)
- [ ] You can explain, without looking: what each of the 5 hooks does in *this* app
- [ ] You can explain why `useCallback` + `React.memo` belong together
- [ ] You can explain why React escaping is your XSS defense
- [ ] You ran `npm audit` and saw a clean report

Then move on: the next learning target in the React track is **routing (React Router)** and **state management (Context API or Zustand)** — the two things every real app adds next.
