import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

// Сценарии сервера.

export const useCases = {
  // Отвечает в тот же чат повтором сообщения.
  async echoMessage(chatId, text) {
    console.log(text)
    await telegramApiClient.sendMessage(chatId, `Ха-ха, я за тобой повторяю: ${text}`)
  },
}
