import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { useCases } from '../application/useCases.mjs'
import { isValidDate } from './helpers.mjs'

// HTTP-сервер на Hono: разбирает запрос, вызывает нужный useCase и отдаёт JSON.

export const httpServer = {
  port: 3000,
  // Публичный HTTPS-адрес сервера (например, от ngrok), задаётся при запуске
  publicUrl: 'https://unsaved-reward-scavenger.ngrok-free.dev',
  webhookPath: '/telegram/webhook',
  app: new Hono(),

  // Регистрирует маршруты приложения.
  setupRoutes() {
    // Сюда Telegram присылает обновления
    this.app.post(this.webhookPath, async (c) => {
      const update = await c.req.json()
      const message = update.message
      if (message?.text) {
        await useCases.echoMessage(message.chat.id, message.text)
      }
      return c.json({ ok: true })
    })

    // Остальные маршруты — только GET
    this.app.use(async (c, next) => {
      if (c.req.method !== 'GET') {
        return c.json({ error: 'Method not allowed' }, 405)
      }
      await next()
    })

    this.app.get('/echo', (c) => c.json(useCases.echo(c.req.query())))

    this.app.get('/schedule', (c) => {
      const { from, to } = c.req.query()
      if ((from && !isValidDate(from)) || (to && !isValidDate(to))) {
        return c.json({ error: 'Даты from и to должны быть в формате YYYY-MM-DD' }, 400)
      }
      return c.json(useCases.getSchedule(from, to))
    })

    this.app.get('/technologies', (c) => c.json(useCases.getTechnologies()))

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
      useCases.registerTelegramWebhook(`${this.publicUrl}${this.webhookPath}`)
    })
  },
}
