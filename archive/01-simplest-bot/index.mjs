import { TELEGRAM_TOKEN } from '../../token.mjs'

const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates`
const response = await fetch(url)
const updates = await response.json()

for (const update of updates.result) {
  console.log(update)
}
