import { useState } from 'react'
import { CATEGORIES } from '../shared'

// ===========================================================================
// ExpenseForm: the "add expense" form.
//
// KEY IDEA - controlled inputs:
//   The input's value comes FROM state, and every keystroke goes THROUGH
//   state (onChange -> setX -> re-render). The state, not the DOM, is the
//   single source of truth. This lets us validate, format and reset the
//   input programmatically. The opposite ("uncontrolled") inputs hide
//   their value inside the DOM - harder to validate, harder to reset.
// ===========================================================================

export default function ExpenseForm({ onAdd, inputRef }) {
  // One piece of state per field. (An alternative is one object state
  // like { description, amount, category } - both are common patterns.)
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('') // string while typing, number on submit
  const [category, setCategory] = useState(CATEGORIES[0])
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    // preventDefault stops the browser's NATIVE form submission (which
    // would reload the page). We handle everything in JavaScript instead.
    event.preventDefault()

    // ---- VALIDATION. Security mindset: never trust user input -----------
    // The user is not the only one who can submit this form. An attacker
    // can send ANY value via DevTools or curl. The form rules below are
    // a wall, and we assume someone is always trying to climb it.
    const nextErrors = {}
    const trimmed = description.trim() // "  food  " -> "food"

    if (trimmed.length === 0) {
      nextErrors.description = 'Please enter a description.'
    } else if (trimmed.length > 60) {
      nextErrors.description = 'Keep it under 60 characters.'
    }

    // Note: <input type="number"> already blocks most junk, but browsers
    // still allow "e" (exponent), "-", and NaN via paste. So we validate
    // the parsed NUMBER too. That's "defense in depth": two layers,
    // each catching what the other misses.
    const parsed = Number(amount)
    if (amount.trim() === '' || Number.isNaN(parsed)) {
      nextErrors.amount = 'Enter a valid number.'
    } else if (parsed <= 0) {
      nextErrors.amount = 'Amount must be greater than 0.'
    } else if (parsed > 1_000_000_000) {
      nextErrors.amount = 'Amount is unreasonably large.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return // stop here - don't call onAdd with bad data
    }

    // Build the new expense object and hand it UP to App via the callback.
    onAdd({
      id: crypto.randomUUID(), // unique id (cryptographically random)
      description: trimmed,
      amount: Math.round(parsed * 100) / 100, // guard against 0.1 + 0.2 float issues
      category,
      date: new Date().toISOString().slice(0, 10), // today as YYYY-MM-DD
    })

    // Reset the form...
    setDescription('')
    setAmount('')
    setCategory(CATEGORIES[0])
    setErrors({})

    // ...and move the cursor back to the first field for fast data entry.
    // useRef in action: inputRef.current is the actual <input> DOM node.
    inputRef.current?.focus()
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <h2>Add an expense</h2>

      <label htmlFor="description">Description</label>
      <input
        id="description"
        ref={inputRef} // <-- the ref from App, attached to this DOM node
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g. Data bundle, groceries…"
        maxLength={80}
        autoComplete="off"
      />
      {errors.description && (
        <p className="field-error" role="alert">{errors.description}</p>
      )}

      <label htmlFor="amount">Amount (₦)</label>
      <input
        id="amount"
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="0.00"
      />
      {errors.amount && (
        <p className="field-error" role="alert">{errors.amount}</p>
      )}

      <label htmlFor="category">Category</label>
      <select
        id="category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <button type="submit" className="btn-primary">
        ➕ Add expense
      </button>
    </form>
  )
}
