// Чистые универсальные функции уровня application.

// Проверяет, что дата YYYY-MM-DD попадает в [from, to] включительно.
// Любую из границ можно не указывать.
export function isDateInRange(date, from, to) {
  return (!from || date >= from) && (!to || date <= to)
}

// Возвращает элементы списка без повторов, по алфавиту.
export function uniqueSorted(items) {
  return [...new Set(items)].sort()
}
