import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { parseAmount, isCurrencyCode } from './helpers.mjs'

// Сценарии сервера.

export const useCases = {
  // Отвечает в тот же чат повтором сообщения.
  async echoMessage(chatId, text) {
    console.log(text)
    await telegramApiClient.sendMessage(chatId, `Ха-ха, я за тобой повторяю: ${text}`)
  },

  // Команда /start — приветствие и список возможностей.
  async startBot(chatId) {
    console.log('/start')
    const text = [
      'Привет! 👋 Вот что я умею:',
      '',
      '🌤 /weather <город> — погода в городе',
      'Например: /weather Москва',
      '',
      '💱 /convert <сумма> <валюта> — перевод суммы в рубли',
      'Например: /convert 100 USD',
    ].join('\n')
    await telegramApiClient.sendMessage(chatId, text)
  },

  // Команда /weather <город> — пока заглушка.
  async showWeather(chatId, city) {
    console.log('/weather', { city })
    if (!city) {
      await telegramApiClient.sendMessage(
        chatId,
        'Не указан город. Формат: /weather <город>\nНапример: /weather Москва',
      )
      return
    }
    await telegramApiClient.sendMessage(chatId, `Прогноз погоды для «${city}» ещё в разработке 🚧`)
  },

  // Команда /convert <сумма> <валюта> — пока заглушка, перевод всегда в рубли.
  async convertCurrency(chatId, amountText, currencyText) {
    console.log('/convert', { amount: amountText, currency: currencyText })
    const amount = parseAmount(amountText)
    const currency = currencyText.toUpperCase()
    if (amount === null || !isCurrencyCode(currency)) {
      await telegramApiClient.sendMessage(
        chatId,
        'Неверный формат. Формат: /convert <сумма> <валюта>\nНапример: /convert 100 USD',
      )
      return
    }
    await telegramApiClient.sendMessage(
      chatId,
      `Конвертация ${amount} ${currency} в рубли ещё в разработке 🚧`,
    )
  },
}
