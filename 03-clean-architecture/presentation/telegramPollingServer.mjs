import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { useCases } from '../application/useCases.mjs'

// Сервер: раз в intervalMs забирает новые сообщения и передаёт их в useCases.

export const telegramPollingServer = {
  intervalMs: 5000,
  offset: 0,

  async poll() {
    const updates = await telegramApiClient.getUpdates(this.offset)

    for (const update of updates) {
      this.offset = update.update_id + 1

      const message = update.message
      if (!message?.text) continue

      useCases.echoMessage(message.chat.id, message.text)
    }
  },

  start() {
    setInterval(() => this.poll(), this.intervalMs)
  },
}
