# C4-диаграммы: Telegram-бот

Архитектура Telegram-бота на трёх уровнях модели C4:

1. **Context** — бот как единое целое, его пользователи и внешние системы.
2. **Container** — из каких запускаемых частей состоит система и как они связаны.
3. **Component** — из каких модулей состоит приложение бота.

Диаграммы написаны на [C4-PlantUML](https://github.com/plantuml-stdlib/C4-PlantUML).
Каждая диаграмма лежит в отдельном файле `.puml` рядом с этим README. Как их посмотреть:

- в WebStorm / IntelliJ — плагин **PlantUML Integration** рендерит открытый `.puml`-файл;
- в VS Code — расширение **PlantUML** (`jebbs.plantuml`);
- онлайн — скопировать содержимое файла в <https://www.plantuml.com/plantuml>.

Библиотека C4 подключается через `!include` по URL, поэтому для рендера нужен интернет.

Диаграммы описывают целевое состояние по спецификациям [`01-currency-exchange.md`](../specs/01-currency-exchange.md)
и [`02-weather.md`](../specs/02-weather.md) и пользовательским сценариям из [`docs/use-cases/user/`](../use-cases/user/).
Предыдущая версия (эхо-бот, конвертация только в рубли) — в [`archive/v1/`](./archive/v1/README.md).

---

## Уровень 1. System Context

Кто пользуется ботом и с какими внешними системами он общается.

Диаграмма: [`01-context.puml`](./01-context.puml)

**Что важно:**

- Пользователь не обращается к боту напрямую — всё идёт через Telegram.
- Бот получает обновления по **вебхуку** (Telegram сам делает POST-запрос), а не опросом, как в шаге `03`.
- Бот больше не повторяет сообщения («эхо»): на всё непонятное он отвечает списком команд.
- Два внешних сервиса данных: Frankfurter (курсы, без ключа) и WeatherAPI.com (погода, нужен персональный API-ключ).

---

## Уровень 2. Container

Из каких частей состоит система при запуске.

Диаграмма: [`02-container.puml`](./02-container.puml)

**Что важно:**

- Сервер работает локально, поэтому Telegram достучаться до него может только через туннель **ngrok**.
- При старте приложение само вызывает `setWebhook` с адресом `PUBLIC_URL + /telegram/webhook` и случайным секретом.
- Секрет приходит в заголовке `X-Telegram-Bot-Api-Secret-Token` каждого вебхука: запросы без него получают `404`.
- Курс запрашивается сразу для пары валют: `GET /v2/rate/{из}/{в}`.
- Погода запрашивается с `lang=ru`, ключ `WEATHER_API_KEY` берётся из `.env` и не попадает ни в репозиторий, ни в логи.

---

## Уровень 3. Component

Из каких модулей состоит контейнер «Приложение бота». Модули сгруппированы по слоям чистой архитектуры;
зависимости (импорты) направлены сверху вниз: **presentation → application → adapters**.
Одно исключение — presenter'ы: тексты разбиты по сценариям (`xxxPresenter`), и каждый сценарий (`xxxUseCase`) сам импортирует свой presenter из presentation.
Тексты — часть презентации, а решение, какой ответ, кому и когда отправить, — бизнес-логика, завязанная на Telegram, поэтому она остаётся в application.
Сценарий берёт у presenter'а текст ответа и сам отправляет его через `telegramApiClient`. Других импортов из presentation у сценариев нет.

Общая диаграмма со всеми сценариями получалась слишком тяжёлой, поэтому уровень разбит на диаграммы по пользовательским сценариям.
Одна диаграмма — один файл из [`docs/use-cases/user/`](../use-cases/user/): `03-component-<имя файла сценария>.puml`.
На каждой — общая часть (ngrok, `index.mjs`, `httpServer`, `telegramRouter`, `telegramApiClient`, конфиг, Telegram) и модули только этого сценария: use case, его presenter и нужный адаптер.

| Пользовательский сценарий | Диаграмма |
| --- | --- |
| `uc-start-bot` | [`03-component-uc-start-bot.puml`](./03-component-uc-start-bot.puml) |
| `uc-convert-currency` | [`03-component-uc-convert-currency.puml`](./03-component-uc-convert-currency.puml) |
| `uc-show-weather` | [`03-component-uc-show-weather.puml`](./03-component-uc-show-weather.puml) |
| `uc-get-command-list` | [`03-component-uc-get-command-list.puml`](./03-component-uc-get-command-list.puml) |

**Как обрабатывается сообщение** (на примере `/weather Москва`):

1. Telegram присылает POST на `/telegram/webhook` (через ngrok).
2. Middleware в `telegramRouter` сверяет секрет из заголовка с `webhookSecret`.
3. Обработчик маршрута пропускает обновления без нового сообщения (например, отредактированное) — без ответа пользователю.
4. Из первого слова выделяется команда: регистр не важен, суффикс `@имя_бота` отбрасывается. Город — весь текст после команды (`Нижний Новгород`). Вызывается `showWeatherUseCase.execute({ chatId, city })`.
5. `showWeatherUseCase.execute` проверяет город, запрашивает погоду через `weatherApiClient`, берёт нужный текст у `showWeatherPresenter` (`weather`, `noCity`, `notFound`, `serviceError`) и отправляет его через `telegramApiClient.sendMessage`.
6. Маршрут всегда возвращает Telegram `{ ok: true }`, чтобы сообщение не пришло повторно.

| Команда | Сценарий | Presenter и его тексты | Внешний сервис | Пользовательский сценарий |
| --- | --- | --- | --- | --- |
| `/start` | `startBotUseCase.execute({ chatId, firstName })` | `startBotPresenter`: `greeting(firstName)` — с именем или без | — | `uc-start-bot` |
| `/convert <сумма> <из> <в>` | `convertCurrencyUseCase.execute({ chatId, amount, from, to })` | `convertCurrencyPresenter`: `result`, `badFormat`, `notFound`, `serviceError` | Frankfurter API | `uc-convert-currency` |
| `/weather <город>` | `showWeatherUseCase.execute({ chatId, city })` | `showWeatherPresenter`: `weather`, `noCity`, `notFound`, `serviceError` | WeatherAPI.com | `uc-show-weather` |
| всё остальное: текст, `/foo`, стикер, фото | `getCommandListUseCase.execute({ chatId })` | `getCommandListPresenter`: `commandList` — только `/convert` и `/weather`, без `/start` | — | `uc-get-command-list` |

Все тексты ответов (на русском) лежат в presenter'ах (presentation), по одному на сценарий; они только строят текст. Отправляют ответ сценарии через Telegram Bot API (`sendMessage`).

**Конфигурация** — внешний блок (`.env` и `../../src/token.mjs`, оба в `.gitignore`). Каждый модуль читает только своё:
`httpServer` — `PORT`, `PUBLIC_URL`; `telegramApiClient` — `TELEGRAM_TOKEN`; `weatherApiClient` — `WEATHER_API_KEY`.
Секрет вебхука в конфиге не хранится: `telegramRouter` генерирует его заново при каждом запуске.

**Что изменилось относительно [`archive/v2`](./archive/v2/README.md):**

- `telegramMessagePresenter` разбит по пользовательским сценариям: `startBotPresenter`, `getCommandListPresenter`, `convertCurrencyPresenter`, `showWeatherPresenter` (файлы `src/presentation/xxxPresenter.mjs`).
- Методы без префикса команды: `weatherNotFound` → `showWeatherPresenter.notFound`, `convertError` → `convertCurrencyPresenter.serviceError`, `start` → `startBotPresenter.greeting` и т. д.
- `messagePresenter` больше не передаётся параметром: `telegramRouter` presenter'ы не импортирует, каждый сценарий импортирует свой presenter сам (осознанное исключение из правила слоёв).
- Диаграмма уровня 3 разбита по пользовательским сценариям: вместо `03-component.puml` — четыре файла `03-component-uc-*.puml`.
- Код в `src/` соответствует этим диаграммам.
