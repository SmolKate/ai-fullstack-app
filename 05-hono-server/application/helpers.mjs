// Чистые функции для разбора аргументов команд.

// Строка в положительное число: "100", "10.5", "10,5". Иначе — null.
export function parseAmount(value) {
  if (!/^\d+([.,]\d+)?$/.test(value)) {
    return null
  }
  const amount = Number(value.replace(',', '.'))
  return amount > 0 ? amount : null
}

// Дата "ГГГГ-ММ-ДД" → "ДД.ММ.ГГГГ": "2026-11-29" → "29.11.2026".
export function formatDate(value) {
  const [year, month, day] = value.split('-')
  return `${day}.${month}.${year}`
}

// Код валюты из трёх латинских букв: "USD", "eur".
export function isCurrencyCode(value) {
  return /^[a-z]{3}$/i.test(value)
}
