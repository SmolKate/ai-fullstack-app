import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { weatherApiClient } from '../adapters/weatherApiClient.mjs'

// Сценарий uc-show-weather: /weather <город> — текущая погода через WeatherAPI.

export const showWeatherUseCase = {
  async execute({ chatId, city, messagePresenter }) {
    console.log('/weather', { city })
    if (!city) {
      await telegramApiClient.sendMessage(chatId, messagePresenter.weatherNoCity())
      return
    }

    let weather
    try {
      weather = await weatherApiClient.getCurrentWeather(city)
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, messagePresenter.weatherError())
      return
    }

    if (!weather) {
      await telegramApiClient.sendMessage(chatId, messagePresenter.weatherNotFound(city))
      return
    }

    await telegramApiClient.sendMessage(chatId, messagePresenter.weather(weather))
  },
}
