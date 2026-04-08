import { useState, useRef, useCallback } from 'react'
import StyleCard from './components/StyleCard'
import DiffView from './components/DiffView'
import { STYLE_PROFILES } from './styleProfiles'
import { streamClaude } from './utils/claude'

// ─── Theme token maps ────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    '--bg':          '#0a0a0f',
    '--surface':     '#111118',
    '--surface2':    '#1a1a24',
    '--border':      '#2a2a38',
    '--fg':          '#e8e8f0',
    '--fg-muted':    '#6868a0',
    '--accent':      '#8b5cf6',
    '--accent-light':'rgba(139,92,246,0.12)',
    '--red':         '#f87171',
    '--red-bg':      'rgba(248,113,113,0.12)',
    '--green':       '#4ade80',
    '--green-bg':    'rgba(74,222,128,0.12)',
  },
  light: {
    '--bg':          '#f8f8fc',
    '--surface':     '#ffffff',
    '--surface2':    '#f2f2f8',
    '--border':      '#e2e2ec',
    '--fg':          '#111118',
    '--fg-muted':    '#7070a0',
    '--accent':      '#7c3aed',
    '--accent-light':'rgba(139,92,246,0.08)',
    '--red':         '#dc2626',
    '--red-bg':      'rgba(220,38,38,0.08)',
    '--green':       '#16a34a',
    '--green-bg':    'rgba(22,163,74,0.08)',
  },
}

function applyTheme(themeName) {
  const tokens = THEMES[themeName]
  Object.entries(tokens).forEach(([k, v]) =>
    document.documentElement.style.setProperty(k, v)
  )
}

// ─── Section label helper ────────────────────────────────────────────────────
function Label({ children, style }) {
  return (
    <div
      style={{
        fontSize: '11px',
        fontFamily: "'Geist Mono', monospace",
        color: 'var(--fg-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.09em',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [theme,          setTheme]          = useState('dark')
  const [selectedStyle,  setSelectedStyle]  = useState('concise')
  const [inputText,      setInputText]      = useState('')
  const [rewrittenText,  setRewrittenText]  = useState('')
  const [isRewriting,    setIsRewriting]    = useState(false)
  const [showDiff,       setShowDiff]       = useState(false)
  const [explanation,    setExplanation]    = useState('')
  const [isExplaining,   setIsExplaining]   = useState(false)
  const [error,          setError]          = useState('')
  const [streamProgress, setStreamProgress] = useState(0)
  const [copied,         setCopied]         = useState(false)

  const outputRef = useRef(null)

  const isDark   = theme === 'dark'
  const profile  = STYLE_PROFILES[selectedStyle]
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0

  // ── Toggle theme ────────────────────────────────────────────────────────────
  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
  }

  // ── Rewrite ─────────────────────────────────────────────────────────────────
  const rewrite = useCallback(async () => {
    if (!inputText.trim() || isRewriting) return
    setError('')
    setShowDiff(false)
    setRewrittenText('')
    setExplanation('')
    setIsRewriting(true)
    setStreamProgress(0)

    let accumulated = ''

    try {
      await streamClaude({
        system: profile.systemPrompt,
        messages: [{ role: 'user', content: inputText }],
        onToken: (text) => {
          accumulated += text
          setRewrittenText(accumulated)
          setStreamProgress(
            Math.min(95, (accumulated.length / Math.max(inputText.length * 0.8, 1)) * 100)
          )
          outputRef.current?.scrollTo(0, outputRef.current.scrollHeight)
        },
      })

      setStreamProgress(100)
      setTimeout(() => setShowDiff(true), 400)
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setIsRewriting(false)
    }
  }, [inputText, isRewriting, profile])

  // ── Explain changes ─────────────────────────────────────────────────────────
  const explain = useCallback(async () => {
    if (!rewrittenText || !inputText || isExplaining) return
    setExplanation('')
    setIsExplaining(true)

    const prompt = `Original text:\n\n${inputText}\n\nRewritten text:\n\n${rewrittenText}\n\nBriefly explain the 3 most significant changes you made and why each one improves the documentation. Be specific — reference actual phrases from the text. Format as a numbered list.`

    try {
      let acc = ''
      await streamClaude({
        messages: [{ role: 'user', content: prompt }],
        onToken: (text) => {
          acc += text
          setExplanation(acc)
        },
      })
    } catch (e) {
      setExplanation('Failed to generate explanation. Please try again.')
    } finally {
      setIsExplaining(false)
    }
  }, [inputText, rewrittenText, isExplaining])

  // ── Copy to clipboard ────────────────────────────────────────────────────────
  const copy = () => {
    navigator.clipboard?.writeText(rewrittenText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  // ── Clear ────────────────────────────────────────────────────────────────────
  const clear = () => {
    setInputText('')
    setRewrittenText('')
    setShowDiff(false)
    setExplanation('')
    setError('')
    setStreamProgress(0)
  }

  // ── Styles (inline, no Tailwind dep) ────────────────────────────────────────
  const s = {
    page: {
      minHeight: '100vh',
      background: 'var(--bg)',
      color: 'var(--fg)',
      fontFamily: "'Geist', sans-serif",
    },
    header: {
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      backdropFilter: 'blur(12px)',
    },
    headerInner: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 28px',
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    logoRow: { display: 'flex', alignItems: 'center', gap: '10px' },
    logoIcon: {
      width: '32px', height: '32px',
      background: 'var(--accent)',
      borderRadius: '9px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '17px',
      boxShadow: '0 2px 12px rgba(139,92,246,0.35)',
      flexShrink: 0,
    },
    logoText: { fontSize: '15px', fontWeight: 600, letterSpacing: '-0.02em' },
    phaseBadge: {
      padding: '2px 9px',
      background: 'var(--accent-light)',
      border: '1px solid rgba(139,92,246,0.3)',
      borderRadius: '100px',
      fontSize: '10px',
      fontFamily: "'Geist Mono', monospace",
      color: 'var(--accent)',
      letterSpacing: '0.05em',
      whiteSpace: 'nowrap',
    },
    main: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '36px 28px 64px',
      display: 'flex',
      flexDirection: 'column',
      gap: '28px',
    },
    styleGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '10px',
    },
    editorGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px',
      alignItems: 'start',
    },
    editorCol: { display: 'flex', flexDirection: 'column', gap: '8px' },
    editorBox: {
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    },
    textarea: {
      padding: '18px',
      fontSize: '14px',
      lineHeight: '1.75',
      color: 'var(--fg)',
      minHeight: '300px',
      width: '100%',
      resize: 'none',
      outline: 'none',
      border: 'none',
      background: 'transparent',
      fontFamily: "'Geist', sans-serif",
    },
    editorFooter: {
      padding: '10px 16px',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'var(--surface2)',
    },
    ghost: {
      fontSize: '11px',
      color: 'var(--fg-muted)',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      fontFamily: "'Geist', sans-serif",
      padding: '2px 6px',
      borderRadius: '4px',
    },
    footer: {
      paddingTop: '24px',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    footerText: {
      fontSize: '12px',
      color: 'var(--fg-muted)',
      fontFamily: "'Geist Mono', monospace",
    },
  }

  return (
    <div style={s.page}>
      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div style={s.logoRow}>
            <div style={s.logoIcon}>✍️</div>
            <div style={s.logoText}>
              WriteRight<span style={{ color: 'var(--accent)' }}> AI</span>
            </div>
            <div style={s.phaseBadge}>PHASE 3 · APP 2</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '12px', color: 'var(--fg-muted)', fontFamily: "'Geist Mono', monospace" }}>
              {wordCount} words
            </span>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                width: '36px', height: '36px',
                borderRadius: '8px',
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                color: 'var(--fg)',
                fontSize: '16px',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main style={s.main}>

        {/* Style Profiles */}
        <section>
          <Label style={{ marginBottom: '10px' }}>Style Profile</Label>
          <div style={s.styleGrid}>
            {Object.values(STYLE_PROFILES).map((p) => (
              <StyleCard
                key={p.key}
                profile={p}
                active={selectedStyle === p.key}
                theme={theme}
                onClick={() => setSelectedStyle(p.key)}
              />
            ))}
          </div>
        </section>

        {/* Editor + Output */}
        <section style={s.editorGrid}>

          {/* ── Input ── */}
          <div style={s.editorCol}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label>Input</Label>
              {inputText && (
                <button onClick={clear} style={s.ghost}>Clear</button>
              )}
            </div>

            <div style={s.editorBox}>
              <textarea
                style={s.textarea}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Paste your rough documentation here…\n\nExample: "The user should be aware that in order to successfully complete the authentication process, it is important to note that the system will require them to provide their credentials…"`}
                aria-label="Documentation input"
              />
              <div style={s.editorFooter}>
                <span style={{ fontSize: '11px', color: 'var(--fg-muted)', fontFamily: "'Geist Mono', monospace" }}>
                  {inputText.length.toLocaleString()} chars
                </span>
                <button
                  onClick={rewrite}
                  disabled={!inputText.trim() || isRewriting}
                  style={{
                    padding: '8px 20px',
                    borderRadius: '8px',
                    background: inputText.trim() && !isRewriting ? profile.color : 'var(--border)',
                    color: inputText.trim() && !isRewriting ? '#fff' : 'var(--fg-muted)',
                    fontSize: '13px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: inputText.trim() && !isRewriting ? 'pointer' : 'not-allowed',
                    transition: 'all 0.15s',
                    fontFamily: "'Geist', sans-serif",
                    letterSpacing: '-0.01em',
                  }}
                >
                  {isRewriting ? 'Rewriting…' : `Rewrite → ${profile.label}`}
                </button>
              </div>
            </div>
          </div>

          {/* ── Output ── */}
          <div style={s.editorCol}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label>Rewritten · {profile.label}</Label>
              {rewrittenText && !isRewriting && (
                <button onClick={copy} style={s.ghost}>
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              )}
            </div>

            <div
              ref={outputRef}
              style={{
                background: 'var(--surface)',
                border: `1px solid ${isRewriting ? profile.color + '60' : 'var(--border)'}`,
                borderRadius: '12px',
                padding: '18px',
                fontSize: '14px',
                lineHeight: '1.75',
                minHeight: '300px',
                maxHeight: '560px',
                overflowY: 'auto',
                transition: 'border-color 0.3s',
                position: 'relative',
              }}
            >
              {/* Progress bar */}
              {isRewriting && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    height: '2px',
                    width: `${streamProgress}%`,
                    background: profile.color,
                    borderRadius: '0 2px 2px 0',
                    transition: 'width 0.3s',
                  }}
                />
              )}

              {!rewrittenText && !isRewriting && (
                <div style={{ color: 'var(--fg-muted)', fontStyle: 'italic', fontSize: '14px' }}>
                  Rewritten text will appear here, streaming in real time…
                </div>
              )}

              {rewrittenText && (
                <div
                  className={isRewriting ? 'streaming-cursor' : ''}
                  style={{
                    whiteSpace: 'pre-wrap',
                    '--style-color': profile.color,
                    animation: 'slideIn 0.3s ease both',
                  }}
                >
                  {rewrittenText}
                </div>
              )}
            </div>

            {/* Action buttons */}
            {rewrittenText && !isRewriting && (
              <div className="slide-in" style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setShowDiff(v => !v)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: showDiff ? 'var(--accent-light)' : 'var(--surface2)',
                    border: `1px solid ${showDiff ? 'rgba(139,92,246,0.4)' : 'var(--border)'}`,
                    color: showDiff ? 'var(--accent)' : 'var(--fg)',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    fontFamily: "'Geist', sans-serif",
                  }}
                >
                  {showDiff ? 'Hide' : 'Show'} Diff
                </button>

                <button
                  onClick={explain}
                  disabled={isExplaining}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'var(--surface2)',
                    border: '1px solid var(--border)',
                    color: 'var(--fg)',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: isExplaining ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s',
                    opacity: isExplaining ? 0.6 : 1,
                    fontFamily: "'Geist', sans-serif",
                  }}
                >
                  {isExplaining ? 'Explaining…' : '✨ Explain Changes'}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Error */}
        {error && (
          <div
            className="slide-in"
            style={{
              padding: '12px 16px',
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.3)',
              borderRadius: '8px',
              color: 'var(--red)',
              fontSize: '14px',
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Diff View */}
        {showDiff && rewrittenText && inputText && (
          <section className="slide-in">
            <Label style={{ marginBottom: '10px' }}>Tracked Changes</Label>
            <DiffView original={inputText} rewritten={rewrittenText} />
          </section>
        )}

        {/* Explain Changes */}
        {(explanation || isExplaining) && (
          <section
            className="slide-in"
            style={{
              padding: '22px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
            }}
          >
            <Label style={{ marginBottom: '14px' }}>✨ Change Explanation</Label>
            <div
              className={isExplaining ? 'streaming-cursor' : ''}
              style={{
                fontSize: '14px',
                lineHeight: '1.8',
                color: 'var(--fg)',
                whiteSpace: 'pre-wrap',
                fontFamily: "'Geist', sans-serif",
                '--style-color': 'var(--accent)',
              }}
            >
              {explanation || (isExplaining ? ' ' : '')}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer style={s.footer}>
          <span style={s.footerText}>
            WriteRight AI · React · Claude API · Streaming · Custom Diff
          </span>
          <span style={s.footerText}>DOCSTRUCT Phase 3 · App 2/5</span>
        </footer>

      </main>
    </div>
  )
}
