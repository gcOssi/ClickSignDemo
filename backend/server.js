import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import dotenv from 'dotenv'

dotenv.config()
const app = express()
const PORT = process.env.PORT || 4001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(morgan('dev'))
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cors({ origin: FRONTEND_URL, credentials: false }))

app.get('/health', (req, res) => res.json({ ok: true }))

// Minimal webhook endpoint – customize validation to your needs
app.post('/webhooks/clicksign', (req, res) => {
  // TODO: verify signature headers if provided by Clicksign setup
  console.log('[webhook] received event:', JSON.stringify(req.body))
  res.status(200).json({ received: true })
})

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`)
})
