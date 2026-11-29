import { Hono } from 'hono'
import { useCases } from '../application/useCases.mjs'

// Маршруты /telegram/*: сюда Telegram присылает обновления.

export const telegramRoutes = {
  // Секрет вебхука: новый при каждом запуске, знают его только сервер и Telegram.
  webhookSecret: crypto.randomUUID(),
  app: new Hono(),

  setupRoutes() {
    // Чужой запрос без верного секрета — делаем вид, что адреса нет
    this.app.use(async (c, next) => {
      if (c.req.header('X-Telegram-Bot-Api-Secret-Token') !== this.webhookSecret) {
        return c.json({ error: 'Not found' }, 404)
      }
      await next()
    })

    this.app.post('/webhook', async (c) => {
      const update = await c.req.json()
      const message = update.message
      if (message?.text) {
        await useCases.echoMessage(message.chat.id, message.text)
      }
      return c.json({ ok: true })
    })
  },
}

// Маршруты регистрируются сразу при импорте — серверу остаётся только подключить app
telegramRoutes.setupRoutes()
