// Клиент WeatherAPI.com: только HTTP-запросы, без логики бота.

export const weatherApiClient = {
  apiUrl: 'https://api.weatherapi.com/v1',
  // Ключ из переменных окружения (файл .env); в лог не пишем
  apiKey: process.env.WEATHER_API_KEY,
  // Код ошибки WeatherAPI «город не найден»
  notFoundCode: 1006,

  // Текущая погода в городе. Город не найден — null, другие ошибки — исключение.
  async getCurrentWeather(city) {
    const params = new URLSearchParams({ key: this.apiKey, q: city, lang: 'ru' })
    const response = await fetch(`${this.apiUrl}/current.json?${params}`)
    const result = await response.json()

    if (result.error?.code === this.notFoundCode) {
      return null
    }
    if (result.error) {
      throw new Error(`WeatherAPI: ${result.error.message}`)
    }

    return {
      city: result.location.name,
      country: result.location.country,
      temperature: result.current.temp_c,
      feelsLike: result.current.feelslike_c,
      condition: result.current.condition.text,
      humidity: result.current.humidity,
      windKph: result.current.wind_kph,
    }
  },
}
