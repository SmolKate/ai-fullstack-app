import { formatNumber } from './helpers.mjs'

// Тексты сценария uc-convert-currency. Только строит текст, ничего не отправляет.

export const convertCurrencyPresenter = {
  // Подсказка формата команды
  hint: 'Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR',

  result({ amount, from, to, result, rate, date }) {
    return [
      `💱 ${formatNumber(amount)} ${from} = ${formatNumber(result)} ${to}`,
      `Курс на ${date}: 1 ${from} = ${rate} ${to}`,
    ].join('\n')
  },

  badFormat() {
    return `🤔 Не понял запрос.\n${this.hint}`
  },

  notFound(currency) {
    return `❌ Не знаю такую валюту (${currency}).\n${this.hint}`
  },

  serviceError() {
    return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.'
  },
}
