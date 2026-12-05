> **Архивная версия `v5`.** Состояние бота до команд `/joke` и `/dog`: `/start`, `/convert`, `/weather`
> и список команд, продакшен на Render. Ссылки на спецификации, код и диаграммы развёртывания ведут на актуальные файлы.
> Актуальные диаграммы — [`../../README.md`](../../README.md).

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

Диаграммы описывают целевое состояние по спецификациям [`01-currency-exchange.md`](../../../specs/01-currency-exchange.md)
и [`02-weather.md`](../../../specs/02-weather.md) и пользовательским сценариям из [`docs/use-cases/user/`](../../../use-cases/user/).
Предыдущие версии — в [`archive/`](../): `v1` — эхо-бот, конвертация только в рубли; `v2` — один общий presenter; `v3` — токен в `token.mjs`, настройки из `process.env`; `v4` — только локальный запуск через ngrok, конфигурация отдельным контейнером.

Дополнительно к трём уровням есть **диаграммы развёртывания** — по одной на окружение: локальная разработка и продакшен на render.com.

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

Из каких частей состоит система в продакшене (render.com).

Диаграмма: [`02-container.puml`](./02-container.puml)

**Что важно:**

- Система — один контейнер: Node.js-приложение, развёрнутое как web service на Render. Telegram шлёт вебхук на его публичный адрес `*.onrender.com`.
- Туннель ngrok нужен только при локальной разработке, поэтому на этой диаграмме его нет (см. [`04-deployment-local.puml`](../../04-deployment-local.puml)).
- Переменные окружения не показаны: это настройки контейнера, а не отдельная часть системы.
- При старте приложение само вызывает `setWebhook` с адресом `PUBLIC_URL + /telegram/webhook` и случайным секретом.
- Секрет приходит в заголовке `X-Telegram-Bot-Api-Secret-Token` каждого вебхука: запросы без него получают `404`.
- Курс запрашивается сразу для пары валют: `GET /v2/rate/{из}/{в}`.
- Погода запрашивается с `lang=ru` и ключом `WEATHER_API_KEY`; ключ не попадает ни в репозиторий, ни в логи.

---

## Уровень 3. Component

Из каких модулей состоит контейнер «Приложение бота». Модули сгруппированы по слоям чистой архитектуры;
зависимости (импорты) направлены сверху вниз: **presentation → application → adapters**.
Одно исключение — presenter'ы: тексты разбиты по сценариям (`xxxPresenter`), и каждый сценарий (`xxxUseCase`) сам импортирует свой presenter из presentation.
Тексты — часть презентации, а решение, какой ответ, кому и когда отправить, — бизнес-логика, завязанная на Telegram, поэтому она остаётся в application.
Сценарий берёт у presenter'а текст ответа и сам отправляет его через `telegramApiClient`. Других импортов из presentation у сценариев нет.

Общая диаграмма со всеми сценариями получалась слишком тяжёлой, поэтому уровень разбит на диаграммы по пользовательским сценариям.
Одна диаграмма — один файл из [`docs/use-cases/user/`](../../../use-cases/user/): `03-component-<имя файла сценария>.puml`.
На каждой — общая часть (`index.mjs`, `httpServer`, `telegramRouter`, `telegramApiClient`, Telegram) и модули только этого сценария: use case, его presenter и нужный адаптер.
Вебхук на диаграммах идёт сразу от Telegram к `httpServer`; что стоит между ними (Render или ngrok) — на диаграммах развёртывания.

| Пользовательский сценарий | Диаграмма |
| --- | --- |
| `uc-start-bot` | [`03-component-uc-start-bot.puml`](./03-component-uc-start-bot.puml) |
| `uc-convert-currency` | [`03-component-uc-convert-currency.puml`](./03-component-uc-convert-currency.puml) |
| `uc-show-weather` | [`03-component-uc-show-weather.puml`](./03-component-uc-show-weather.puml) |
| `uc-get-command-list` | [`03-component-uc-get-command-list.puml`](./03-component-uc-get-command-list.puml) |

**Как обрабатывается сообщение** (на примере `/weather Москва`):

1. Telegram присылает POST на `/telegram/webhook` (в продакшене через Render, локально через ngrok).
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

**Настройки** на диаграммах не показаны. Значения берутся из переменных окружения: локально — из `.env`, на Render — из настроек сервиса.
[`../../src/config.mjs`](../../../../src/config.mjs) читает `process.env` и экспортирует один объект `config` с группами по сервисам; каждый модуль импортирует его сам.
Секрет вебхука в конфиге не хранится: `telegramRouter` генерирует его заново при каждом запуске.

---

## Диаграммы развёртывания

Дополнительный вид, а не уровень C4: где запускается контейнер «Приложение бота» в каждом окружении.

| Окружение | Диаграмма |
| --- | --- |
| Локальная разработка | [`04-deployment-local.puml`](../../04-deployment-local.puml) |
| Продакшен, render.com | [`04-deployment-production.puml`](../../04-deployment-production.puml) |

**Что важно — локально:**

- Приложение запускается на машине разработчика: `npm start` (или `npm run debug`), слушает `localhost:3000`.
- Telegram не может достучаться до `localhost`, поэтому рядом запущен ngrok (`npm run tunnel`): публичный адрес `*.ngrok-free.dev` указывается в `PUBLIC_URL`.
- Запрос идёт Telegram → ngrok cloud → ngrok agent → приложение.

**Что важно — продакшен:**

- Инфраструктура описана в [`render.yaml`](../../../../render.yaml) (Blueprint): web service на Node.js 26, сборка `npm ci` (ровно версии из `package-lock.json`), запуск `npm start`.
- Render сам даёт HTTPS-адрес `*.onrender.com` (он и есть `PUBLIC_URL`) и задаёт `PORT`; его прокси на диаграмме не показан — это внутренняя часть платформы.
- Бесплатный план, один экземпляр: после ~15 минут без запросов сервис засыпает, первый вебхук будит его с задержкой.
- Репозиторий и автодеплой из GitHub на диаграмму не попадают: это доставка кода, а не то, что работает.

**Что изменилось относительно [`archive/v4`](../v4/README.md):**

- Контейнерная диаграмма показывает продакшен на Render: ngrok с неё убран и перенесён на диаграмму локального развёртывания.
- Конфигурация (`.env`, `src/config.mjs`) больше не отдельный контейнер и не компонент: переменные окружения на диаграммах не показываются, стрелки `→ config` удалены.
- На компонентных диаграммах вебхук идёт `Telegram → httpServer`.
- Добавлены две диаграммы развёртывания: локальная и продакшен.
