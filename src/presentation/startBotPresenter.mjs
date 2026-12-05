// Тексты сценария uc-start-bot. Только строит текст, ничего не отправляет.

export const startBotPresenter = {
  // Приветствие — с именем из профиля или без
  greeting(firstName) {
    const greeting = firstName ? `👋 Привет, ${firstName}!` : '👋 Привет!'
    return [
      `${greeting} Я умею конвертировать валюты и показывать погоду.`,
      'Попробуй, например:',
      '/convert 100 USD EUR',
      '/weather Минск',
    ].join('\n')
  },
}
