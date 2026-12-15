import { Router } from 'express'
import {
  authStatus,
  clearedSessionCookie,
  sessionCookie,
  verifyAccessPassword,
} from '../auth'

const router = Router()

router.get('/status', (req, res) => {
  res.json(authStatus(req))
})

router.post('/login', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!password) {
    res.status(400).json({ error: 'Enter the site password.' })
    return
  }
  if (!verifyAccessPassword(password)) {
    res.status(401).json({ error: 'Incorrect password.' })
    return
  }
  res.setHeader('Set-Cookie', sessionCookie())
  res.json(authStatus(req))
})

router.post('/logout', (_req, res) => {
  res.setHeader('Set-Cookie', clearedSessionCookie())
  res.json({ ok: true })
})

export default router
