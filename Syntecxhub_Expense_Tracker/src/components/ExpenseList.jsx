import { memo } from 'react'
import ExpenseItem from './ExpenseItem'

// ===========================================================================
// ExpenseList: renders the (already filtered) list of expenses.
//
// React.memo = "only re-render me when my PROPS actually change".
// Without it, ANY state change in App (even typing in the search box)
// re-renders the whole list. With memo, the list re-renders only when
// `expenses` or `onDelete` change - and because App wraps onDelete in
// useCallback, it doesn't change when you type. Optimization works.
//
// Check it yourself later: open React DevTools -> Profiler -> record
// typing in the search box. The list items should NOT re-render.
// ===========================================================================

function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return (
      <p className="empty-state">
        🧾 No expenses here yet.
        <br />
        <small>Add one on the left, or loosen the search/filter.</small>
      </p>
    )
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        // key: React's way of tracking each item. Must be unique & stable
        // (never the array index - indices shift when you delete items
        // and React can render the wrong item).
        <ExpenseItem key={expense.id} expense={expense} onDelete={onDelete} />
      ))}
    </ul>
  )
}

export default memo(ExpenseList)
