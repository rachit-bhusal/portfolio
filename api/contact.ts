import type { IncomingMessage, ServerResponse } from 'node:http'
import { contactAddress } from '../src/contact-address.mjs'
const used = new Map<string, number[]>()
export default async function contact(
  req: IncomingMessage & { body?: Record<string, string> },
  res: ServerResponse,
) {
  const finish = (code: number) => {
    res.statusCode = code
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: code === 200 }))
  }
  if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json'))
    return finish(405)
  if (req.headers.origin && req.headers.origin !== 'https://' + req.headers.host) return finish(403)
  if (Number(req.headers['content-length']) > 16000) return finish(413)
  const { name, email, message, website } = req.body ?? {}
  if (
    website ||
    ![name, email, message].every((v) => typeof v === 'string' && v.trim()) ||
    name.length > 80 ||
    /[\r\n]/.test(name) ||
    email.length > 254 ||
    !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.trim().length < 10 ||
    message.length > 3000
  )
    return finish(400)
  const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress),
    now = Date.now()
  const attempts = (used.get(ip) ?? []).filter((t) => now - t < 60000)
  if (attempts.length >= 3) return finish(429)
  if (used.size > 3000) used.clear()
  used.set(ip, [...attempts, now])
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM) return finish(503)
  try {
    const upstream = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM,
        to: contactAddress,
        reply_to: email,
        subject: 'Portfolio contact from ' + name,
        text: message + '\n\n' + email,
      }),
      signal: AbortSignal.timeout(8000),
    })
    return finish(upstream.ok ? 200 : 502)
  } catch {
    return finish(502)
  }
}
