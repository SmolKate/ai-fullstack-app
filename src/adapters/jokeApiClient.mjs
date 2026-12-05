import { config } from '../config.mjs'

// Клиент JokeAPI: только HTTP-запросы, без логики бота.

export const jokeApiClient = {
  apiUrl: config.jokeApi.apiUrl,
  // Код ошибки JokeAPI «шуток не найдено»: неизвестная категория или в ней нет безопасных шуток
  notFoundCode: 106,

  // Случайная безопасная шутка. Без категории — из любой.
  // Шуток не найдено — null, другие ошибки — исключение.
  async getJoke(category = 'Any') {
    // Регистр категории сервису не важен; спецсимволы экранируем, чтобы не сломать адрес
    const response = await fetch(`${this.apiUrl}/joke/${encodeURIComponent(category)}?safe-mode`)
    const result = await response.json()

    if (result?.error && result.code === this.notFoundCode) {
      return null
    }
    if (result?.error || !response.ok) {
      throw new Error(`JokeAPI: ${result?.message ?? response.status}`)
    }

    // Два вида шуток: из одной части и из двух (завязка и развязка)
    if (result?.type === 'single' && this.isText(result.joke)) {
      return { type: 'single', text: result.joke }
    }
    if (result?.type === 'twopart' && this.isText(result.setup) && this.isText(result.delivery)) {
      return { type: 'twopart', setup: result.setup, delivery: result.delivery }
    }
    // Ответ не того формата — ошибка сервиса, иначе в ответе будет undefined
    throw new Error('JokeAPI: неожиданный формат ответа')
  },

  // Непустая строка
  isText(value) {
    return typeof value === 'string' && value.trim() !== ''
  },
}
