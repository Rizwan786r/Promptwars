import test from 'node:test'
import assert from 'node:assert/strict'

let app
let server
let baseUrl

test.before(async () => {
  process.env.NODE_ENV = 'test'
  ;({ app } = await import('./server.js'))
  server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

test.after(() => new Promise(resolve => server.close(resolve)))

test('health endpoint reports demo backend', async () => {
  const response = await fetch(`${baseUrl}/api/health`)
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.status, 'healthy')
  assert.equal(body.mode, 'demo')
})

test('core management endpoints return arrays', async () => {
  for (const route of ['/api/disasters', '/api/areas', '/api/requests', '/api/inventory', '/api/warehouses', '/api/vehicles', '/api/orders', '/api/deliveries']) {
    const response = await fetch(`${baseUrl}${route}`)
    assert.equal(response.status, 200, route)
    assert.ok(Array.isArray(await response.json()), route)
  }
})

test('disaster creation returns demo-labelled record', async () => {
  const response = await fetch(`${baseUrl}/api/disasters`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Test Storm', type: 'Storm', severity: 'High' }),
  })
  assert.equal(response.status, 201)
  const body = await response.json()
  assert.match(body.source, /Demo|demo/i)
})

test('approval endpoint updates relief order', async () => {
  const response = await fetch(`${baseUrl}/api/orders/RO-501/approve`, { method: 'PATCH' })
  assert.equal(response.status, 200)
  assert.equal((await response.json()).status, 'Approved')
})

test('unknown API route returns structured 404', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`)
  assert.equal(response.status, 404)
  assert.equal((await response.json()).error, 'API route not found')
})
