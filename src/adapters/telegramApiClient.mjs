import { config } from '../config.mjs'

// Клиент Telegram Bot API: только HTTP-запросы, без логики бота.

export const telegramApiClient = {
  apiUrl: `${config.telegram.apiUrl}/bot${config.telegram.token}`,

  // Регистрирует адрес, на который Telegram будет присылать обновления,
  // и секрет, который Telegram пришлёт в заголовке каждого запроса.
  // Секрет в лог не пишем.
  async setWebhook(url, secretToken) {
    try {
      const response = await fetch(`${this.apiUrl}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, secret_token: secretToken }),
      })
      const result = await response.json()
      if (result.ok) {
        console.log(`Вебхук Telegram установлен: ${url}`)
      } else {
        console.error(`Не удалось установить вебхук: ${result.description}`)
      }
    } catch (error) {
      // Нет сети или ответ не JSON — бот не падает, пишем в лог
      console.error(`Не удалось установить вебхук: ${error.message}`)
    }
  },

  async sendMessage(chatId, text) {
    await fetch(`${this.apiUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
  },

  // Фото картинкой по адресу; скачивает его сам Telegram.
  // Telegram отклонил отправку — исключение, чтобы сценарий мог ответить текстом.
  async sendPhoto(chatId, photoUrl) {
    const response = await fetch(`${this.apiUrl}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
    })
    const result = await response.json()
    if (!result.ok) {
      throw new Error(`Telegram sendPhoto: ${result.description}`)
    }
  },
}
