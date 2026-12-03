import { telegramApiClient } from '../adapters/telegramApiClient.mjs'

// Сценарий uc-get-command-list: на всё непонятное — список команд.

export const getCommandListUseCase = {
  async execute({ chatId, messagePresenter }) {
    console.log('список команд')
    await telegramApiClient.sendMessage(chatId, messagePresenter.commandList())
  },
}
