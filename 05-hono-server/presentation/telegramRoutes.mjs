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
      if (!message?.text) {
        return c.json({ ok: true })
      }

      const chatId = message.chat.id
      // Делим текст на слова, лишние пробелы отбрасываем
      const [firstWord, ...args] = message.text.trim().split(/\s+/)
      // Команда без упоминания бота: "/start@my_bot" → "/start"
      const command = firstWord.split('@')[0]

      if (command === '/start') {
        await useCases.startBot(chatId)
      } else if (command === '/weather') {
        // Город может быть из нескольких слов: "Нижний Новгород"
        await useCases.showWeather(chatId, args.join('_'))
      } else if (command === '/convert') {
        // Всё после суммы — валюта; лишние слова не пройдут проверку формата
        const [amount = '', ...currency] = args
        await useCases.convertCurrency(chatId, amount, currency.join(' '))
      } else {
        await useCases.echoMessage(chatId, message.text)
      }
      return c.json({ ok: true })
    })
  },
}

// Маршруты регистрируются сразу при импорте — серверу остаётся только подключить app
telegramRoutes.setupRoutes()
