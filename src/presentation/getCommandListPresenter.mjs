// Тексты сценария uc-get-command-list. Только строит текст, ничего не отправляет.

export const getCommandListPresenter = {
  // /start в списке нет: пользователь уже общается с ботом
  commandList() {
    return [
      'Рад буду помочь, выбери команду:',
      '/convert <сумма> <из валюты> <в валюту> — конвертация, например /convert 100 USD EUR',
      '/weather <город> — погода сейчас, например /weather Минск',
      '/joke [категория] — шутка, например /joke programming',
      '/dog — случайное фото собаки',
    ].join('\n')
  },
}
