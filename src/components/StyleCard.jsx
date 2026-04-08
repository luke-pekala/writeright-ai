/**
 * StyleCard — clickable profile selector tile
 */
export default function StyleCard({ profile, active, onClick, theme }) {
  const isDark = theme === 'dark'

  return (
    <button
      onClick={onClick}
      style={{
        padding: '16px',
        borderRadius: '12px',
        border: `1px solid ${active ? profile.color : 'var(--border)'}`,
        background: active
          ? `${profile.color}18`
          : isDark ? 'var(--surface)' : 'var(--surface)',
        color: 'var(--fg)',
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'all 0.15s',
        outline: 'none',
        width: '100%',
        fontFamily: "'Geist', sans-serif",
      }}
      aria-pressed={active}
      aria-label={`Select ${profile.label} style`}
    >
      <div style={{ fontSize: '22px', marginBottom: '8px' }}>{profile.icon}</div>
      <div
        style={{
          fontSize: '14px',
          fontWeight: 600,
          marginBottom: '3px',
          color: active ? profile.color : 'var(--fg)',
          letterSpacing: '-0.01em',
        }}
      >
        {profile.label}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--fg-muted)', lineHeight: 1.45 }}>
        {profile.description}
      </div>
    </button>
  )
}
