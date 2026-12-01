import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { weatherApiClient } from '../adapters/weatherApiClient.mjs'
import { frankfurterApiClient } from '../adapters/frankfurterApiClient.mjs'
// Эксперимент: тексты берём из presentation (нарушает правило зависимостей сверху вниз)
import { telegramMessages } from '../presentation/telegramMessages.mjs'
import { parseAmount, isCurrencyCode } from './helpers.mjs'

// Сценарии бота.

export const useCases = {
  // Отвечает в тот же чат повтором сообщения.
  async echoMessage(chatId, text) {
    console.log(text)
    await telegramApiClient.sendMessage(chatId, telegramMessages.echo(text))
  },

  // Команда /start — приветствие и список возможностей.
  async startBot(chatId) {
    console.log('/start')
    await telegramApiClient.sendMessage(chatId, telegramMessages.start())
  },

  // Команда /weather <город> — текущая погода через WeatherAPI.
  async showWeather(chatId, city) {
    console.log('/weather', { city })
    if (!city) {
      await telegramApiClient.sendMessage(chatId, telegramMessages.weatherNoCity())
      return
    }

    let weather
    try {
      weather = await weatherApiClient.getCurrentWeather(city)
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, telegramMessages.weatherError())
      return
    }

    if (!weather) {
      await telegramApiClient.sendMessage(chatId, telegramMessages.weatherNotFound(city))
      return
    }

    // Скорость ветра: км/ч → м/с
    const windMs = Math.round(weather.windKph / 3.6)
    await telegramApiClient.sendMessage(chatId, telegramMessages.weather({ ...weather, windMs }))
  },

  // Команда /convert <сумма> <валюта> — перевод суммы в рубли по курсу Frankfurter.
  async convertCurrency(chatId, amountText, currencyText) {
    console.log('/convert', { amount: amountText, currency: currencyText })
    const amount = parseAmount(amountText)
    const currency = currencyText.toUpperCase()
    if (amount === null || !isCurrencyCode(currency)) {
      await telegramApiClient.sendMessage(chatId, telegramMessages.convertBadFormat())
      return
    }

    let found
    try {
      found = await frankfurterApiClient.getRate(currency, 'RUB')
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, telegramMessages.convertError())
      return
    }

    if (!found) {
      await telegramApiClient.sendMessage(chatId, telegramMessages.convertNotFound(currency))
      return
    }

    // Сумма в рублях по курсу
    const rub = amount * found.rate
    const text = telegramMessages.convert({ amount, currency, rub, rate: found.rate, date: found.date })
    await telegramApiClient.sendMessage(chatId, text)
  },
}
