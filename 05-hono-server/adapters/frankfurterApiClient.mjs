// Клиент Frankfurter: курсы валют, только HTTP-запросы, без логики бота.

export const frankfurterApiClient = {
  apiUrl: 'https://api.frankfurter.dev/v2',
  // Код ответа «неизвестная валюта»
  invalidCurrencyStatus: 422,

  // Курс base → quote: сколько quote дают за 1 base.
  // Валюта не найдена — null, другие ошибки — исключение.
  async getRate(base, quote) {
    const params = new URLSearchParams({ base })
    const response = await fetch(`${this.apiUrl}/rates?${params}`)

    if (response.status === this.invalidCurrencyStatus) {
      return null
    }
    if (!response.ok) {
      throw new Error(`Frankfurter: HTTP ${response.status}`)
    }

    // Ответ — массив курсов, ищем нужную валюту
    const rates = await response.json()
    const found = rates.find((item) => item.quote === quote)
    return found ? { rate: found.rate, date: found.date } : null
  },
}
