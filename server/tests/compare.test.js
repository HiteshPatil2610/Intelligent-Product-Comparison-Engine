import request from 'supertest'
import { expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'

const app = createApp(() => 'demo', sampleCatalogue)
const compare = body => request(app).post('/api/compare').send(body)
const skus = ['HP-01', 'HP-02', 'HP-03']

it('uses only explicit criteria and resolves catalogue values', async () => {
  const { body } = await compare({ skus, weights: { pricePaise: 70, batteryHours: 30 } }).expect(200)
  expect(body.winners).toEqual(['HP-01'])
  expect(body.ranking[1].score).toBeCloseTo(61.666667)
  expect(body.criteria).toHaveLength(2)
})

it('uses category defaults for four power banks when weights are omitted', async () => {
  const { body } = await compare({ skus: ['pb-01', 'PB-02', 'PB-03', 'PB-04'] }).expect(200)
  expect(body.ranking).toHaveLength(4)
  expect(body.criteria.map(rule => rule.maxPoints)).toEqual([40, 20, 20, 20])
})

it.each([
  { skus: ['HP-01'] }, { skus: [...skus, 'HP-04', 'HP-05'] },
  { skus: ['hp-01', 'HP-01'] }, { skus: ['HP-01', 'PB-01'] },
  { skus, pricePaise: 1 }, { skus, weights: {} }, { skus, weights: { rating: 0 } },
  { skus, weights: { ports: 1 } }, { skus, weights: { rating: '50' } },
  { skus, weights: { rating: -1 } }, { skus, weights: { rating: 101 } }
])('rejects invalid request %j', async body => {
  await compare(body).expect(400)
})

it('reports missing products and database outages separately', async () => {
  await compare({ skus: ['HP-01', 'HP-99'] }).expect(404)
  await request(createApp(() => 'disconnected')).post('/api/compare').send({ skus }).expect(503)
})
