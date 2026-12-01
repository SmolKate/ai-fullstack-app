import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { telegramRoutes } from './telegramRoutes.mjs'

// HTTP-сервер на Hono: собирает группы маршрутов и запускается.

export const httpServer = {
  // Настройки берём из переменных окружения (файл .env)
  port: Number(process.env.PORT) || 3000,
  // Публичный HTTPS-адрес сервера (например, от ngrok)
  publicUrl: process.env.PUBLIC_URL,
  webhookPath: '/telegram/webhook',
  app: new Hono(),

  // Собирает приложение из групп маршрутов: каждая группа — свой Hono со своим префиксом.
  setupRoutes() {
    this.app.route('/telegram', telegramRoutes.app)

    // Неизвестный путь
    this.app.notFound((c) => c.json({ error: 'Not found' }, 404))
  },

  start() {
    this.setupRoutes()
    serve({ fetch: this.app.fetch, port: this.port }, () => {
      console.log(`Сервер запущен: http://localhost:${this.port}`)

      if (!this.publicUrl) {
        console.warn('PUBLIC_URL не задан — вебхук Telegram не установлен')
        return
      }
      const webhookUrl = `${this.publicUrl}${this.webhookPath}`
      telegramApiClient.setWebhook(webhookUrl, telegramRoutes.webhookSecret)
    })
  },
}
