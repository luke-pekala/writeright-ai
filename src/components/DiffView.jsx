import { computeDiff } from '../utils/diff'

/** Renders a single diff token with appropriate decoration */
function DiffToken({ token }) {
  const base = { fontFamily: "'Geist', sans-serif" }

  if (token.type === 'same') {
    return <span style={{ ...base, color: 'var(--fg)' }}>{token.text} </span>
  }

  if (token.type === 'delete') {
    return (
      <span
        style={{
          ...base,
          textDecoration: 'line-through',
          color: 'var(--red)',
          background: 'var(--red-bg)',
          borderRadius: '2px',
          padding: '0 2px',
        }}
      >
        {token.text}{' '}
      </span>
    )
  }

  if (token.type === 'insert') {
    return (
      <span
        style={{
          ...base,
          textDecoration: 'underline',
          color: 'var(--green)',
          background: 'var(--green-bg)',
          borderRadius: '2px',
          padding: '0 2px',
        }}
      >
        {token.text}{' '}
      </span>
    )
  }

  return null
}

/** Side-by-side diff view with stats bar */
export default function DiffView({ original, rewritten }) {
  const diff = computeDiff(original, rewritten)
  const direction =
    diff.delta < 0 ? 'shorter' : diff.delta > 0 ? 'longer' : 'same length'

  const paneStyle = {
    padding: '16px',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    fontSize: '14px',
    lineHeight: '1.75',
    minHeight: '100px',
    fontFamily: "'Geist', sans-serif",
  }

  const paneLabel = {
    fontSize: '11px',
    fontFamily: "'Geist Mono', monospace",
    color: 'var(--fg-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '6px',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Stats bar */}
      <div
        style={{
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap',
          padding: '10px 16px',
          background: 'var(--surface2)',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          fontSize: '12px',
          fontFamily: "'Geist Mono', monospace",
        }}
      >
        <span style={{ color: 'var(--red)' }}>−{diff.removed} words removed</span>
        <span style={{ color: 'var(--green)' }}>+{diff.added} words added</span>
        <span style={{ color: 'var(--fg-muted)' }}>
          {diff.pct}% {direction} ({diff.origCount} → {diff.rewCount} words)
        </span>
      </div>

      {/* Side-by-side panes */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        {/* Left — Original */}
        <div>
          <div style={paneLabel}>Original</div>
          <div style={paneStyle}>
            {diff.leftTokens.map((t, i) => (
              <DiffToken key={i} token={t} />
            ))}
          </div>
        </div>

        {/* Right — Rewritten */}
        <div>
          <div style={paneLabel}>Rewritten</div>
          <div style={paneStyle}>
            {diff.rightTokens.map((t, i) => (
              <DiffToken key={i} token={t} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
