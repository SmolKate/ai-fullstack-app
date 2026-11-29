import { learningPlanStorage } from '../adapters/learningPlanStorage.mjs'
import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { isDateInRange, uniqueSorted } from './helpers.mjs'

// Сценарии сервера.

export const useCases = {
  // Регистрирует вебхук в Telegram и выводит результат.
  async registerTelegramWebhook(url) {
    const result = await telegramApiClient.setWebhook(url)
    if (result.ok) {
      console.log(`Вебхук Telegram установлен: ${url}`)
    } else {
      console.error(`Не удалось установить вебхук: ${result.description}`)
    }
  },

  // Отвечает в тот же чат повтором сообщения.
  async echoMessage(chatId, text) {
    console.log(text)
    await telegramApiClient.sendMessage(chatId, `Ха-ха, я за тобой повторяю: ${text}`)
  },

  // Возвращает те же query-параметры, что пришли в запросе.
  echo(query) {
    return query
  },

  // Возвращает занятия с датой в диапазоне [from, to] (включительно).
  getSchedule(from, to) {
    return learningPlanStorage.getSchedule().filter((lesson) => isDateInRange(lesson.date, from, to))
  },

  // Возвращает список технологий из расписания без повторов, по алфавиту.
  getTechnologies() {
    return uniqueSorted(learningPlanStorage.getSchedule().flatMap((lesson) => lesson.technologies))
  },
}
