// Тексты сценария uc-tell-joke. Только строит текст, ничего не отправляет.

export const tellJokePresenter = {
  // Подсказка формата команды
  hint: 'Формат: /joke или /joke <категория>\nНапример: /joke programming',

  // Шутку не переводим: она на языке источника (английском)
  joke(joke) {
    if (joke.type === 'twopart') {
      // Завязка, пустая строка, развязка
      return `😄 ${joke.setup}\n\n${joke.delivery}`
    }
    return `😄 ${joke.text}`
  },

  badFormat() {
    return `🤔 Не понял запрос.\n${this.hint}`
  },

  notFound(category) {
    return `❌ Не нашёл шуток в категории «${category}».\n${this.hint}`
  },

  serviceError() {
    return '⚠️ Сервис шуток сейчас недоступен, попробуй позже.'
  },
}
