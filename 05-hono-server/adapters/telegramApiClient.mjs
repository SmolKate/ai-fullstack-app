import { TELEGRAM_TOKEN } from '../../token.mjs'

// Клиент Telegram Bot API: только HTTP-запросы, без логики бота.

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  // Регистрирует адрес, на который Telegram будет присылать обновления.
  async setWebhook(url) {
    const response = await fetch(`${this.apiUrl}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    })
    return response.json()
  },

  async sendMessage(chatId, text) {
    await fetch(`${this.apiUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
  },
}
