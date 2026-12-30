import request from 'supertest'
import { expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp(() => 'unconfigured')

it('reports API health separately from database status', async () => {
  await request(app).get('/api/health').expect(200, { status: 'ok', database: 'unconfigured' })
})

it('returns JSON for unknown endpoints', async () => {
  await request(app).get('/api/unknown').expect(404, { error: 'Route not found' })
})

it('does not echo malformed JSON or expose a stack trace', async () => {
  const response = await request(app).post('/api').type('json').send('{private').expect(400)
  expect(response.body).toEqual({ error: 'Invalid request' })
})
