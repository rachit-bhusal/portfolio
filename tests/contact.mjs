import assert from 'node:assert/strict'
import contact from '../api/contact.ts'
import { profile } from '../src/profile.ts'
const body = { name: 'QA', email: 'test@example.com', message: 'This is a local test.' }
async function send(data, method = 'POST', ip = '127.0.0.1') {
  const req = {
    method,
    headers: { host: 'example.org', 'content-type': 'application/json', 'x-real-ip': ip },
    body: data,
  }
  const res = { setHeader() {}, end() {} }
  await contact(req, res)
  return res.statusCode
}
delete process.env.CONTACT_FROM
delete process.env.RESEND_API_KEY
assert.equal(await send(body, 'GET'), 405)
assert.equal(await send({ ...body, website: 'bot' }), 400)
assert.equal(await send({ ...body, email: 'no' }), 400)
assert.equal(await send({ ...body, message: 'short' }), 400)
assert.equal(await send(body), 503)
process.env.CONTACT_FROM = 'example@example.org'
process.env.RESEND_API_KEY = 'mock-only'
let payload
globalThis.fetch = async (url, params) => {
  payload = JSON.parse(params.body)
  return { ok: true }
}
assert.equal(await send(body), 200)
assert.equal(payload.to, profile.email)
assert.equal(payload.reply_to, body.email)
globalThis.fetch = async () => {
  throw new Error('mock outage')
}
assert.equal(await send(body), 502)
assert.equal(await send(body), 429)
console.log(
  'Validation, spam trap, rate limiting, missing credentials, mocked success and failure passed.',
)
