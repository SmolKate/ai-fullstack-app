import { formatNumber } from './helpers.mjs'

// Все тексты, которые бот отправляет пользователю. Только строит текст, ничего не отправляет.

export const telegramMessagePresenter = {
  // Подсказки формата команд
  convertHint: 'Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR',
  weatherHint: 'Формат: /weather <город>\nНапример: /weather Минск',

  // Команда /start — с именем из профиля или без
  start(firstName) {
    const greeting = firstName ? `👋 Привет, ${firstName}!` : '👋 Привет!'
    return [
      `${greeting} Я умею конвертировать валюты и показывать погоду.`,
      'Попробуй, например:',
      '/convert 100 USD EUR',
      '/weather Минск',
    ].join('\n')
  },

  // Ответ на всё остальное. /start в списке нет: пользователь уже общается с ботом
  commandList() {
    return [
      'Рад буду помочь, выбери команду:',
      '/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR',
      '/weather <город> — погода сейчас, например /weather Минск',
    ].join('\n')
  },

  // Команда /convert
  convert({ amount, from, to, result, rate, date }) {
    return [
      `💱 ${formatNumber(amount)} ${from} = ${formatNumber(result)} ${to}`,
      `Курс на ${date}: 1 ${from} = ${rate} ${to}`,
    ].join('\n')
  },

  convertBadFormat() {
    return `🤔 Не понял запрос.\n${this.convertHint}`
  },

  convertNotFound(currency) {
    return `❌ Не знаю такую валюту (${currency}).\n${this.convertHint}`
  },

  convertError() {
    return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.'
  },

  // Команда /weather
  weather(weather) {
    return [
      `🌤 ${weather.city}, ${weather.country} (${weather.localtime})`,
      `${weather.condition}, ${weather.temperature}°C (ощущается как ${weather.feelsLike}°C)`,
      `Ветер ${weather.windKph} км/ч, влажность ${weather.humidity}%`,
    ].join('\n')
  },

  weatherNoCity() {
    return `🤔 Не указан город.\n${this.weatherHint}`
  },

  weatherNotFound(city) {
    return `❌ Не нашёл город «${city}».\n${this.weatherHint}`
  },

  weatherError() {
    return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.'
  },
}
