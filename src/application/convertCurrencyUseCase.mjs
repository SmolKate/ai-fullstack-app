import { telegramApiClient } from '../adapters/telegramApiClient.mjs'
import { frankfurterApiClient } from '../adapters/frankfurterApiClient.mjs'
import { parseAmount, isCurrencyCode } from './helpers.mjs'

// Сценарий uc-convert-currency: /convert <сумма> <из валюты> <в валюту> по курсу Frankfurter.

export const convertCurrencyUseCase = {
  // amount, from, to приходят текстом, как их написал пользователь
  async execute({ chatId, amount: amountText, from: fromText, to: toText, messagePresenter }) {
    console.log('/convert', { amount: amountText, from: fromText, to: toText })
    const amount = parseAmount(amountText)
    const from = fromText.toUpperCase()
    const to = toText.toUpperCase()
    if (amount === null || !isCurrencyCode(from) || !isCurrencyCode(to)) {
      await telegramApiClient.sendMessage(chatId, messagePresenter.convertBadFormat())
      return
    }

    let found
    try {
      found = await frankfurterApiClient.getRate(from, to)
    } catch (error) {
      console.error(error.message)
      await telegramApiClient.sendMessage(chatId, messagePresenter.convertError())
      return
    }

    if (found.invalidCurrency) {
      await telegramApiClient.sendMessage(chatId, messagePresenter.convertNotFound(found.invalidCurrency))
      return
    }

    const result = amount * found.rate
    const text = messagePresenter.convert({ amount, from, to, result, rate: found.rate, date: found.date })
    await telegramApiClient.sendMessage(chatId, text)
  },
}
