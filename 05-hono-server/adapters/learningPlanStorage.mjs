// Хранилище плана обучения. Пока данные лежат прямо в памяти,
// позже здесь можно будет читать их из файла или базы данных.
// noinspection DuplicatedCode

export const learningPlanStorage = {
  schedule: [
    { date: '2026-11-23', topic: 'Первый Telegram-бот', technologies: ['Node.js', 'Telegram Bot API'] },
    { date: '2026-11-25', topic: 'Бот с опросом по расписанию', technologies: ['Node.js', 'Telegram Bot API'] },
    { date: '2026-11-28', topic: 'Чистая архитектура', technologies: ['JavaScript', 'ES-модули'] },
    { date: '2026-11-30', topic: 'HTTP-сервер без библиотек', technologies: ['Node.js', 'HTTP'] },
    { date: '2026-12-02', topic: 'REST API и JSON', technologies: ['HTTP', 'REST', 'JSON'] },
    { date: '2026-12-05', topic: 'Хранение данных', technologies: ['PostgreSQL', 'SQL'] },
    { date: '2026-12-07', topic: 'Первая страница', technologies: ['HTML', 'CSS'] },
    { date: '2026-12-09', topic: 'Фронтенд, который ходит в API', technologies: ['JavaScript', 'fetch', 'HTTP'] },
  ],

  getSchedule() {
    return this.schedule
  },
}
