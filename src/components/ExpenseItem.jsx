import { memo } from 'react'
import { formatMoney } from '../shared'

// ===========================================================================
// ExpenseItem: ONE row in the list.
//
// 🛡️ SECURITY NOTE - XSS (cross-site scripting):
// Look at line 25: {expense.description}. React renders this value as
// TEXT, never as HTML. If the description were
//   <img src=x onerror="alert('pwned')">
// React would print it literally - no image, no script execution.
// This built-in escaping is your #1 protection against XSS.
//
// The moment a developer writes dangerouslySetInnerHTML or uses
// raw HTML injection, that protection is GONE. As a future security
// analyst: whenever you see dangerouslySetInnerHTML in a codebase,
// your eyes should narrow. 🕵️
// ===========================================================================

function ExpenseItem({ expense, onDelete }) {
  return (
    <li className="expense-item">
      <div className="expense-info">
        {/* Rendered as plain text - XSS-safe by default */}
        <span className="expense-description">{expense.description}</span>
        <span className="expense-meta">
          <span className="chip">{expense.category}</span>
          <span className="expense-date">{expense.date}</span>
        </span>
      </div>

      <div className="expense-actions">
        <strong className="expense-amount">{formatMoney(expense.amount)}</strong>
        <button
          className="delete-btn"
          onClick={() => onDelete(expense.id)}
          aria-label={`Delete ${expense.description}`}
          title="Delete entry"
        >
          ✕
        </button>
      </div>
    </li>
  )
}

export default memo(ExpenseItem)
