import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { weatherApiClient } from '../adapters/weatherApiClient.mjs'
import { frankfurterApiClient } from '../adapters/frankfurterApiClient.mjs'
import { parseAmount, isCurrencyCode, formatDate } from './helpers.mjs'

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

  // Команда /weather <город> — текущая погода через WeatherAPI.
  async showWeather(chatId, city) {
    console.log('/weather', { city })
    if (!city) {
      await telegramApiClient.sendMessage(
        chatId,
        'Не указан город. Формат: /weather <город>\nНапример: /weather Москва',
      )
      return
    }

    let weather
    try {
      weather = await weatherApiClient.getCurrentWeather(city)
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, 'Не удалось получить погоду, попробуй позже 😔')
      return
    }

    if (!weather) {
      await telegramApiClient.sendMessage(chatId, `Не нашёл город «${city}» 🤷`)
      return
    }

    // Скорость ветра: км/ч → м/с
    const windMs = Math.round(weather.windKph / 3.6)
    const text = [
      `🌍 ${weather.city}, ${weather.country}`,
      `🌡 ${weather.temperature}°C, ощущается как ${weather.feelsLike}°C`,
      `☁️ ${weather.condition}`,
      `💧 Влажность: ${weather.humidity}%`,
      `💨 Ветер: ${windMs} м/с`,
    ].join('\n')
    await telegramApiClient.sendMessage(chatId, text)
  },

  // Команда /convert <сумма> <валюта> — перевод суммы в рубли по курсу Frankfurter.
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

    let found
    try {
      found = await frankfurterApiClient.getRate(currency, 'RUB')
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, 'Не удалось получить курс, попробуй позже 😔')
      return
    }

    if (!found) {
      await telegramApiClient.sendMessage(chatId, `Не знаю валюту ${currency} 🤷`)
      return
    }

    // Сумма в рублях: умножаем на курс, показываем до копеек
    const rub = amount * found.rate
    const format = (value) => value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
    const text = [
      `💱 ${format(amount)} ${currency} = ${format(rub)} RUB`,
      `Курс: 1 ${currency} = ${format(found.rate)} RUB (на ${formatDate(found.date)})`,
    ].join('\n')
    await telegramApiClient.sendMessage(chatId, text)
  },
}
