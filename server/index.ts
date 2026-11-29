import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')

const app = express()

// Security headers
app.use((_req, res, next) => {
  // Content Security Policy - allows inline scripts/styles for Vite HMR in dev
  res.setHeader('Content-Security-Policy', 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "font-src 'self' data:; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self';"
  )
  
  // Additional security headers
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.setHeader('Referrer-Policy', 'no-referrer')
  
  next()
})

app.use(express.json())

app.get('/healthz', (_req, res) => {
  res.status(200).send('ok')
})

app.post('/api/extract', (_req, res) => {
  res.status(501).json({
    error: 'not_configured',
    message: 'No LLM key is configured. Set LLM_API_KEY to enable this endpoint; the app works without it.',
  })
})

app.use(express.static(distDir))
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'))
})

const port = process.env.PORT ? Number(process.env.PORT) : 3000
app.listen(port, () => {
  console.log(`Haq Bolo server listening on port ${port}`)
})
