import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

// Сценарий uc-start-bot: приветствие с именем из профиля или без него.

export const startBotUseCase = {
  async execute({ chatId, firstName, messagePresenter }) {
    console.log('/start')
    await telegramApiClient.sendMessage(chatId, messagePresenter.start(firstName))
  },
}
