import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { pack, unpack } from '../src/catalogue/compact.js'
import { categories } from '../src/catalogue/categories.js'
import { sampleCatalogue } from '../src/catalogue/repository.js'
import { resolveTemplates, variants } from '../src/catalogue/templates.js'
import { samples } from '../src/catalogue/samples.js'
import { comparisonProfile } from '../../shared/profile.mjs'
import { rankProducts } from '../../shared/rank.mjs'

it('covers every hardware category with distinct variant IDs', () => {
  const real = samples.filter(p => categories[p.category].fixedBands)
  expect(new Set(real.map(p => p.sku)).size).toBe(real.length)
  expect(real.length).toBeGreaterThan(1000)
  expect(new Set(variants.map(p => p.category))).toEqual(new Set(real.map(p => p.category)))
})

it('rejects invalid family trees and respects false and zero overrides', () => {
  const a = { category: 'controllers', specs: { wireless: true, bumpers: 2 } }
  const b = { ...a, parent: 'a', specs: { wireless: false, bumpers: 0 } }
  const resolve = resolveTemplates({ a, b })
  expect(resolve('b').specs).toEqual(b.specs)
  expect(resolve('a').specs).toEqual(a.specs)
  expect(() => resolveTemplates({ b })).toThrow(/Unknown/)
  expect(() => resolveTemplates({ a: { ...a, parent: 'b' }, b })).toThrow(/Circular/)
  expect(() => resolveTemplates({ a, b: { ...b, category: 'phones' } })).toThrow(/Cross-category/)
})

it('stores only overrides and preserves edits, deletions and old records', () => {
  const { specs, sku } = sampleCatalogue.bySku('ZPH-16P-512')
  const packed = pack(specs, sku)
  expect(Object.keys(packed)).toHaveLength(3)
  expect(unpack(packed)).toEqual(specs)
  expect(unpack(pack(specs))).toEqual(specs)
  const edited = { ...specs, promotion: false }
  expect(unpack(pack(edited, sku))).toEqual(edited)
  delete edited.chip
  expect(unpack(pack(edited, sku))).toEqual(edited)
  expect(() => unpack({ _v: 1, _1: 'missing' })).toThrow(/Unknown/)
})

it.each(['audio', 'earbuds', 'monitors', 'ram'])('uses only supported criteria for mixed %s data', async id => {
  const items = samples.filter(p => p.category === id)
  const mixed = [items[0], items.find(p => p.specs.dataSource)]
  const profile = comparisonProfile(categories[id], mixed)
  const app = createApp(() => 'demo', sampleCatalogue)
  const skus = mixed.map(p => p.sku)
  expect(profile.presets.length).toBeGreaterThanOrEqual(2)
  for (const preset of profile.presets) {
    const expected = rankProducts(mixed, profile, preset.weights)
    const { body } = await request(app).post('/api/compare').send({ skus, preset: preset.id }).expect(200)
    expect(body.scope).toMatch(/Limited/)
    expect(body.ranking).toHaveLength(2)
    expect(body.ranking).toEqual(expected.ranking)
  }
  const unavailable = Object.keys(categories[id].specs).find(key =>
    categories[id].specs[key].direction && !profile.specs[key].direction)
  await request(app).post('/api/compare').send({ skus, weights: { [unavailable]: 100 } }).expect(400)
})

it('derives advertised playback after applying Sony model overrides', () => {
  for (const item of samples.filter(p => p.category === 'audio' && p.specs.musicOff)) {
    expect(item.specs.playback).toBe(item.specs.musicOff)
  }
})
