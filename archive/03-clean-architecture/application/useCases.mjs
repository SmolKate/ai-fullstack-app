import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

// Сценарии бота.

export const useCases = {
  echoDelayMs: 5000,

  // Выводит текст и через echoDelayMs отправляет в тот же чат ответ-повтор.
  // Не ждёт отправки, чтобы не задерживать опрос новых сообщений.
  echoMessage(chatId, text) {
    console.log(text)

    setTimeout(() => {
      telegramApiClient.sendMessage(chatId, `Ха-ха, я за тобой повторяю: ${text}`)
    }, this.echoDelayMs)
  },
}
