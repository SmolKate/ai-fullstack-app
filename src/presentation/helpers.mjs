// Чистые функции для оформления ответов.

// Дата "ГГГГ-ММ-ДД" → "ДД.ММ.ГГГГ": "2026-11-29" → "29.11.2026".
export function formatDate(value) {
  const [year, month, day] = value.split('-')
  return `${day}.${month}.${year}`
}

// Число по-русски, до двух знаков после запятой: 1234.567 → "1 234,57".
export function formatNumber(value) {
  return value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
}
