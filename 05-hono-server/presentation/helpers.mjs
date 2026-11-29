// Чистые универсальные функции уровня presentation.

// Проверяет, что строка — реальная дата в формате YYYY-MM-DD.
export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
