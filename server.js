import express from 'express'
import { createServer } from 'vite'
import fetch from 'node-fetch'
import { readFileSync } from 'fs'

// Load .env manually
try {
  const env = readFileSync('.env', 'utf8')
  for (const line of env.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed.slice(idx + 1).trim()
    process.env[key] = val
  }
} catch (e) { console.error('Could not load .env:', e.message) }

const app = express()
app.use(express.json())

app.post('/api/anthropic/v1/messages', async (req, res) => {
  const apiKey = process.env.VITE_ANTHROPIC_API_KEY
  console.log('API key loaded:', apiKey ? apiKey.substring(0, 20) + '...' : 'MISSING')
  if (!apiKey) {
    return res.status(500).json({ error: 'VITE_ANTHROPIC_API_KEY not set in .env' })
  }
  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    })
    res.status(upstream.status)
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    upstream.body.pipe(res)
  } catch (err) {
    console.error('Proxy error:', err.message)
    res.status(502).json({ error: err.message })
  }
})

const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' })
app.use(vite.ssrFixStacktrace)
app.use(vite.middlewares)

app.listen(3000, () => {
  console.log('  WriteRight AI: http://localhost:3000')
})
