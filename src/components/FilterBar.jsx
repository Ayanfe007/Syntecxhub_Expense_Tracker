import { CATEGORIES } from '../shared'

// ===========================================================================
// FilterBar: search box + category dropdown.
//
// NOT wrapped in React.memo, on purpose. Why? memo + useCallback are for
// components that are EXPENSIVE to re-render (long lists) or re-render
// OFTEN (every keystroke). This tiny bar re-renders cheaply, so adding
// memo here would be premature optimization. Optimize what's actually
// slow - that's engineering judgment, not fashion. 😄
// ===========================================================================

export default function FilterBar({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
}) {
  return (
    <div className="filter-bar">
      <input
        type="search"
        placeholder="🔍 Search description…"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search expenses"
      />
      <select
        value={categoryFilter}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="all">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  )
}
