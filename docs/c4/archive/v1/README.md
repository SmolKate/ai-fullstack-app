# C4-диаграммы: Telegram-бот (архив, версия 1)

> Архивная версия: состояние до спецификаций [`01-currency-exchange.md`](../../../specs/01-currency-exchange.md)
> и [`02-weather.md`](../../../specs/02-weather.md) — эхо-ответ, `/convert <сумма> <валюта>` только в рубли.
> Не редактируется. Актуальные диаграммы — в [`docs/c4/`](../../README.md).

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

---

## Уровень 1. System Context

Кто пользуется ботом и с какими внешними системами он общается.

Диаграмма: [`01-context.puml`](./01-context.puml)

**Что важно:**

- Пользователь не обращается к боту напрямую — всё идёт через Telegram.
- Бот получает обновления по **вебхуку** (Telegram сам делает POST-запрос), а не опросом, как в шаге `03`.

---

## Уровень 2. Container

Из каких частей состоит система при запуске.

Диаграмма: [`02-container.puml`](./02-container.puml)

**Что важно:**

- Сервер работает локально, поэтому Telegram достучаться до него может только через туннель **ngrok**.
- При старте приложение само вызывает `setWebhook` с адресом `PUBLIC_URL + /telegram/webhook` и случайным секретом.
- Секрет приходит в заголовке `X-Telegram-Bot-Api-Secret-Token` каждого вебхука: запросы без него получают `404`.

---

## Уровень 3. Component

Из каких модулей состоит контейнер «Приложение бота». Модули сгруппированы по слоям чистой архитектуры;
зависимости направлены сверху вниз: **presentation → application → adapters**.
Одно исключение (эксперимент): `useCases` берёт тексты ответов из `telegramMessages` (presentation).

Диаграмма: [`03-component.puml`](./03-component.puml)

**Как обрабатывается сообщение** (на примере `/weather Москва`):

1. Telegram присылает POST на `/telegram/webhook` (через ngrok).
2. Middleware в `telegramRoutes` сверяет секрет из заголовка с `webhookSecret`.
3. Обработчик маршрута достаёт `chatId` и текст, выделяет команду `/weather` и аргумент `Москва`, вызывает `useCases.showWeather(chatId, city)`.
4. `useCases.showWeather` запрашивает погоду через `weatherApiClient`, берёт нужный текст из `telegramMessages` (`weather`, `weatherNotFound`, `weatherError`, `weatherNoCity`) и отправляет его через `telegramApiClient.sendMessage`.
5. Маршрут возвращает Telegram `{ ok: true }`.

| Команда | Сценарий `useCases` | Тексты `telegramMessages` | Внешний сервис |
| --- | --- | --- | --- |
| `/start` | `startBot` | `start` | — |
| `/weather <город>` | `showWeather` | `weather`, `weatherNoCity`, `weatherNotFound`, `weatherError` | WeatherAPI.com |
| `/convert <сумма> <валюта>` | `convertCurrency` | `convert`, `convertBadFormat`, `convertNotFound`, `convertError` | Frankfurter API |
| любой другой текст | `echoMessage` | `echo` | — |

Все тексты ответов собраны в `telegramMessages` (presentation); сценарии берут их оттуда и отправляют через Telegram Bot API (`sendMessage`).
