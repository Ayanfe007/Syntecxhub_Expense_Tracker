import { formatMoney } from '../shared'

// ===========================================================================
// SummaryCards: the 4 stat cards at the top.
// Pure presentation - receives pre-computed `stats` via props.
// (The actual math lives in App.jsx inside useMemo.)
// ===========================================================================

export default function SummaryCards({ stats }) {
  const { total, count, average, biggest } = stats

  return (
    <section className="summary-grid" aria-label="Summary">
      <div className="summary-card highlight">
        <span className="summary-label">Total spent</span>
        <strong className="summary-value">{formatMoney(total)}</strong>
      </div>
      <div className="summary-card">
        <span className="summary-label">Entries</span>
        <strong className="summary-value">{count}</strong>
      </div>
      <div className="summary-card">
        <span className="summary-label">Average</span>
        <strong className="summary-value">{formatMoney(average)}</strong>
      </div>
      <div className="summary-card">
        <span className="summary-label">Biggest expense</span>
        <strong className="summary-value">
          {count > 0 ? formatMoney(biggest.amount) : '—'}
        </strong>
        {count > 0 && <small className="summary-sub">{biggest.description}</small>}
      </div>
    </section>
  )
}
