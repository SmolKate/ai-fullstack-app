import { Hono } from 'hono'
import { startBotUseCase } from '../application/startBotUseCase.mjs'
import { getCommandListUseCase } from '../application/getCommandListUseCase.mjs'
import { convertCurrencyUseCase } from '../application/convertCurrencyUseCase.mjs'
import { showWeatherUseCase } from '../application/showWeatherUseCase.mjs'
import { telegramMessagePresenter } from './telegramMessagePresenter.mjs'

// Маршруты /telegram/*: сюда Telegram присылает обновления.

export const telegramRouter = {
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
      // Обновление без нового сообщения (например, отредактированное) — без ответа
      if (update.message) {
        try {
          await this.handleMessage(update.message)
        } catch (error) {
          // Ошибка не должна ронять бота: Telegram иначе пришлёт сообщение повторно
          console.error(error.message)
        }
      }
      return c.json({ ok: true })
    })
  },

  // Выделяет команду и аргументы и вызывает нужный сценарий
  async handleMessage(message) {
    const chatId = message.chat.id
    const messagePresenter = telegramMessagePresenter
    // Стикер, фото — текста нет, отвечаем списком команд
    const text = message.text ?? ''

    // Делим текст на слова, лишние пробелы отбрасываем
    const [firstWord = '', ...args] = text.trim().split(/\s+/)
    // Регистр не важен, упоминание бота отбрасываем: "/Convert@my_bot" → "/convert"
    const command = firstWord.split('@')[0].toLowerCase()

    if (command === '/start') {
      await startBotUseCase.execute({ chatId, firstName: message.from?.first_name, messagePresenter })
    } else if (command === '/convert') {
      // Лишние слова попадут в «в валюту» и не пройдут проверку формата
      const [amount = '', from = '', ...to] = args
      await convertCurrencyUseCase.execute({ chatId, amount, from, to: to.join(' '), messagePresenter })
    } else if (command === '/weather') {
      // Город может быть из нескольких слов: "Нижний Новгород"
      await showWeatherUseCase.execute({ chatId, city: args.join(' '), messagePresenter })
    } else {
      await getCommandListUseCase.execute({ chatId, messagePresenter })
    }
  },
}

// Маршруты регистрируются сразу при импорте — серверу остаётся только подключить app
telegramRouter.setupRoutes()
