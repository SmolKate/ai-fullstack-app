import { TELEGRAM_TOKEN } from '../token.mjs'

const INTERVAL_MS = 5000
let offset = 0

async function getUpdates() {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?offset=${offset}`
  const response = await fetch(url)
  const updates = await response.json()

  for (const update of updates.result) {
    console.log(update.message?.text)
    offset = update.update_id + 1
  }
}

setInterval(getUpdates, INTERVAL_MS)
