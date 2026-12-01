import { TELEGRAM_TOKEN } from '../../../token.mjs'

// Клиент Telegram Bot API: только HTTP-запросы, без логики бота.

export const telegramApiClient = {
  apiUrl: `https://api.telegram.org/bot${TELEGRAM_TOKEN}`,

  async getUpdates(offset) {
    const response = await fetch(`${this.apiUrl}/getUpdates?offset=${offset}`)
    const updates = await response.json()
    return updates.result
  },

  async sendMessage(chatId, text) {
    await fetch(`${this.apiUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
  },
}
