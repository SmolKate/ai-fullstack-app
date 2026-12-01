import { TELEGRAM_TOKEN } from '../../token.mjs'

const API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`
const INTERVAL_MS = 5000
let offset = 0

async function sendMessage(chatId, text) {
  await fetch(`${API_URL}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  })
}

async function getUpdates() {
  const response = await fetch(`${API_URL}/getUpdates?offset=${offset}`)
  const updates = await response.json()

  for (const update of updates.result) {
    offset = update.update_id + 1

    const message = update.message
    if (!message?.text) continue

    console.log(message.text)
    await sendMessage(message.chat.id, `Ха-ха, я за тобой повторяю: ${message.text}`)
  }
}

setInterval(getUpdates, INTERVAL_MS)
