import { learningPlanStorage } from '../adapters/learningPlanStorage.mjs'
import { isDateInRange, uniqueSorted } from './helpers.mjs'

// Сценарии сервера.

export const useCases = {
  // Возвращает те же query-параметры, что пришли в запросе.
  echo(query) {
    return query
  },

  // Возвращает занятия с датой в диапазоне [from, to] (включительно).
  getSchedule(from, to) {
    return learningPlanStorage.getSchedule().filter((lesson) => isDateInRange(lesson.date, from, to))
  },

  // Возвращает список технологий из расписания без повторов, по алфавиту.
  getTechnologies() {
    return uniqueSorted(learningPlanStorage.getSchedule().flatMap((lesson) => lesson.technologies))
  },
}
