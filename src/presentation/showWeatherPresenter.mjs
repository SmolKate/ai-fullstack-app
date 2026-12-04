// Тексты сценария uc-show-weather. Только строит текст, ничего не отправляет.

export const showWeatherPresenter = {
  // Подсказка формата команды
  hint: 'Формат: /weather <город>\nНапример: /weather Минск',

  weather(weather) {
    return [
      `🌤 ${weather.city}, ${weather.country} (${weather.localtime})`,
      `${weather.condition}, ${weather.temperature}°C (ощущается как ${weather.feelsLike}°C)`,
      `Ветер ${weather.windKph} км/ч, влажность ${weather.humidity}%`,
    ].join('\n')
  },

  noCity() {
    return `🤔 Не указан город.\n${this.hint}`
  },

  notFound(city) {
    return `❌ Не нашёл город «${city}».\n${this.hint}`
  },

  serviceError() {
    return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.'
  },
}
