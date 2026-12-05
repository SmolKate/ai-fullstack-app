import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { telegramRouter } from './telegramRouter.mjs'
import { config } from '../config.mjs'

// HTTP-сервер на Hono: собирает группы маршрутов и запускается.

export const httpServer = {
  // Настройки из config.mjs (значения в .env)
  port: config.server.port,
  // Публичный HTTPS-адрес сервера (например, от ngrok)
  publicUrl: config.server.publicUrl,
  webhookPath: '/telegram/webhook',
  app: new Hono(),

  // Собирает приложение из групп маршрутов: каждая группа — свой Hono со своим префиксом.
  setupRoutes() {
    this.app.route('/telegram', telegramRouter.app)

    // Неизвестный путь
    this.app.notFound((c) => c.json({ error: 'Not found' }, 404))
  },

  start() {
    this.setupRoutes()
    serve({ fetch: this.app.fetch, port: this.port }, () => {
      console.log(`Сервер запущен: http://localhost:${this.port}`)

      // publicUrl обязателен: его наличие проверяет config.mjs при старте
      const webhookUrl = `${this.publicUrl}${this.webhookPath}`
      telegramApiClient.setWebhook(webhookUrl, telegramRouter.webhookSecret)
    })
  },
}
