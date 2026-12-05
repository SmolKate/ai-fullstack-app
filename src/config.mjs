// Все настройки бота, сгруппированные по сервисам. Секреты берём из .env, в этом файле их нет

// Имена обязательных переменных .env, которые не заданы
const missingEnv = []

// Читает обязательную переменную окружения; пустую запоминает для ошибки ниже
function requireEnv(name) {
  const value = process.env[name]
  if (!value) {
    missingEnv.push(name)
  }
  return value
}

export const config = {
  // HTTP-сервер
  server: {
    // Необязательный: по умолчанию 3000
    port: Number(process.env.PORT) || 3000,
    // Публичный HTTPS-адрес (например, от ngrok)
    publicUrl: requireEnv('PUBLIC_URL'),
  },
  // Telegram Bot API
  telegram: {
    apiUrl: 'https://api.telegram.org',
    token: requireEnv('TELEGRAM_TOKEN'),
  },
  // WeatherAPI.com
  weather: {
    apiUrl: 'https://api.weatherapi.com/v1',
    apiKey: requireEnv('WEATHER_API_KEY'),
  },
  // Frankfurter, курсы валют
  frankfurter: {
    apiUrl: 'https://api.frankfurter.dev/v2',
  },
  // JokeAPI, шутки
  jokeApi: {
    apiUrl: 'https://v2.jokeapi.dev',
  },
  // Dog CEO API, фото собак
  dogApi: {
    apiUrl: 'https://dog.ceo/api',
  },
}

// Проверка при старте: без любой обязательной настройки бот не запускается.
// В ошибке только имена переменных, значения не выводим — там секреты
if (missingEnv.length > 0) {
  throw new Error(`В .env не заданы: ${missingEnv.join(', ')} (образец — .env.example)`)
}
