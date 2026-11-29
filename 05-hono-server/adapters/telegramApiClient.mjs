import { TELEGRAM_TOKEN } from '../../token.mjs'

// Клиент Telegram Bot API: только HTTP-запросы, без логики бота.

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  // Регистрирует адрес, на который Telegram будет присылать обновления,
  // и секрет, который Telegram пришлёт в заголовке каждого запроса.
  // Секрет в лог не пишем.
  async setWebhook(url, secretToken) {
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
  },

  async sendMessage(chatId, text) {
    await fetch(`${this.apiUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
  },
}
