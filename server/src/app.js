import { compareHandler } from './comparison/compare.js'
import { catalogueRoutes } from './catalogue/routes.js'
import { mongoCatalogue } from './catalogue/repository.js'
import express from 'express'
import helmet from 'helmet'

export function createApp(databaseStatus, catalogue = mongoCatalogue) {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: '32kb' }))

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store')
    res.json({ status: 'ok', database: databaseStatus() })
  })

  const available = () => catalogue !== mongoCatalogue || databaseStatus() === 'connected'
  app.post('/api/compare', compareHandler(catalogue, available))
  app.use('/api', catalogueRoutes(catalogue, available))

  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))

  app.use((err, _req, res, _next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 500
    res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request' })
  })
  return app
}
