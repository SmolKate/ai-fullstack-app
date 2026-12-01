import { formatDate, formatNumber } from './helpers.mjs'

// Все тексты, которые бот отправляет пользователю.

export const telegramMessages = {
  // Повтор сообщения пользователя
  echo(text) {
    return `Ха-ха, я за тобой повторяю: ${text}`
  },

  // Команда /start — приветствие и список возможностей
  start() {
    return [
      'Привет! 👋 Вот что я умею:',
      '',
      '🌤 /weather <город> — погода в городе',
      'Например: /weather Москва',
      '',
      '💱 /convert <сумма> <валюта> — перевод суммы в рубли',
      'Например: /convert 100 USD',
    ].join('\n')
  },

  // Команда /weather
  weatherNoCity() {
    return 'Не указан город. Формат: /weather <город>\nНапример: /weather Москва'
  },

  weatherError() {
    return 'Не удалось получить погоду, попробуй позже 😔'
  },

  weatherNotFound(city) {
    return `Не нашёл город «${city}» 🤷`
  },

  weather(weather) {
    return [
      `🌍 ${weather.city}, ${weather.country}`,
      `🌡 ${weather.temperature}°C, ощущается как ${weather.feelsLike}°C`,
      `☁️ ${weather.condition}`,
      `💧 Влажность: ${weather.humidity}%`,
      `💨 Ветер: ${weather.windMs} м/с`,
    ].join('\n')
  },

  // Команда /convert
  convertBadFormat() {
    return 'Неверный формат. Формат: /convert <сумма> <валюта>\nНапример: /convert 100 USD'
  },

  convertError() {
    return 'Не удалось получить курс, попробуй позже 😔'
  },

  convertNotFound(currency) {
    return `Не знаю валюту ${currency} 🤷`
  },

  convert({ amount, currency, rub, rate, date }) {
    return [
      `💱 ${formatNumber(amount)} ${currency} = ${formatNumber(rub)} RUB`,
      `Курс: 1 ${currency} = ${formatNumber(rate)} RUB (на ${formatDate(date)})`,
    ].join('\n')
  },
}
