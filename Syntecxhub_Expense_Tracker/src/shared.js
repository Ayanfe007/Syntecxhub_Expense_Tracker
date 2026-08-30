// ---------------------------------------------------------------------------
// SHARED constants & helpers
//
// Why a separate file? Both App.jsx and ExpenseForm.jsx need the category
// list. If we defined it inside App.jsx and imported it into ExpenseForm,
// we'd create a CIRCULAR import (App imports Form, Form imports App) -
// React apps crash on that. So shared values live in their own module.
// ---------------------------------------------------------------------------

export const CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Health',
  'Other',
]

// Intl.NumberFormat formats numbers the way a human expects:
// 2500 -> "₦2,500.00"  (currency grouping, decimal places, symbol)
export const formatMoney = (value) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 2,
  }).format(value)
