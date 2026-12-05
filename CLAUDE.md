# Telegram bot: project rules

A learning Telegram bot on Node.js (ES modules, `.mjs`).

## Repository structure

- The current bot lives at the repo root, all code in `src/`. The root holds only project files: `package.json`, `.env`, `.env.example`, `docs/`, `CLAUDE.md`.
- Earlier learning steps (`01-simplest-bot` … `04-http-echo-server`) are in `archive/`. They are not modified; new work goes into `src/`.
- Project-wide searches, checks and edits skip the archive folders `archive/` and `docs/c4/archive/`: don't search them, don't report on them, don't change them. Open an archive file only when it is named explicitly.
- All secrets and settings (`TELEGRAM_TOKEN`, `WEATHER_API_KEY`, `PORT`, `PUBLIC_URL`) are in `.env` at the root. It is in `.gitignore`: never commit it or print secrets to logs. Keys without values are listed in `.env.example`.
- `src/config.mjs` holds no secrets: it reads `process.env` and exports one object `config`, grouped by service: `config.server` (`port`, `publicUrl`), `config.telegram` (`apiUrl`, `token`), `config.weather` (`apiUrl`, `apiKey`), `config.frankfurter` (`apiUrl`), `config.jokeApi` (`apiUrl`), `config.dogApi` (`apiUrl`). External API base URLs live there too. Code imports all settings only through `import { config } from '../config.mjs'`, never from `process.env` directly and never hardcoded in modules. A new setting goes into the group of its service (or a new group). Required `.env` values are read through `requireEnv('NAME')`. On import `config.mjs` throws an error listing the names of all empty variables (names only, never values), so the bot does not start with an incomplete config. A new required `.env` setting is read with `requireEnv` too.
- Run the bot with `npm start` from the repo root (`node --env-file-if-exists=.env src/index.mjs`). An archived step runs with `node archive/NN-name/index.mjs`.

## Architecture

The code is split into three layers, each in its own folder inside `src/`:

```
src/
├── index.mjs                               ← entry point, startup only
├── adapters/                               ← external APIs: telegramApiClient, weatherApiClient, …
├── application/                            ← bot scenarios: one file per use case, xxxUseCase.mjs
└── presentation/                           ← connection with the user
    ├── httpServer.mjs                      ← Hono server, mounts route groups
    ├── telegramRouter.mjs                  ← incoming Telegram updates and routing
    └── xxxPresenter.mjs                    ← reply texts, one file per use case
```

### Rule 1. One layer — one object literal

- Each module of a layer is **one object literal** with methods: `export const telegramApiClient = { ... }`. This covers the layer's entry file (`httpServer`, each use case in `application/`, each client in `adapters/`) and any extra modules inside the layer, such as Hono route groups.
- No factory functions or own classes for these modules. Library instances (`new Hono()`) are fine as object properties.
- State and settings are properties of the object (`offset`, `intervalMs`, `apiUrl`, `webhookSecret`), accessed from methods via `this`.
- Objects are named after their content, in camelCase: `telegramApiClient`, `showWeatherUseCase`, `httpServer`, `telegramRouter`, `showWeatherPresenter`.
- Hono route group (`presentation/telegramRouter.mjs`): an object with `app: new Hono()` and a `setupRoutes()` method that registers its middleware and routes on `this.app`. The module calls `telegramRouter.setupRoutes()` itself, right after the object, so routes are registered on import. The server only mounts the group, one line per group: `this.app.route('/telegram', telegramRouter.app)`. Don't call `setupRoutes()` anywhere else, or routes get registered twice. Settings the server also needs (like `webhookSecret`) are read from the object: `telegramRouter.webhookSecret`.
- Pure, universal functions (no side effects, no `this`, not tied to this project's data) go into `helpers.mjs` inside the same layer folder, as named function exports: `export function isValidDate(value) { ... }`. The layer's object imports them from `./helpers.mjs`.

### Rule 2. Dependencies point top-down only, never passed along

- Layer order from top to bottom: **presentation → application → adapters**.
- An upper layer may import **any** lower layer directly, not only the adjacent one. For example, presentation imports both use cases and `telegramApiClient`.
- A lower layer **never** imports an upper one. Adapters import nothing from application or presentation.
- **The one exception: presenters.** Each use case imports its own presenter directly from presentation: `showWeatherUseCase` imports `showWeatherPresenter`. Reply texts belong to presentation, but deciding which reply to send, where and when is business logic tied to Telegram, so it stays in application. A use case imports only its own presenter and nothing else from presentation (not routers, not `httpServer`, not other presenters). Presenters import nothing from application or adapters.
- Dependencies are **not passed** through parameters down the chain. Each module imports what it needs itself. The same goes for config: `telegramApiClient` imports `config` itself and reads `config.telegram.token`, and use cases import their presenters themselves.

### Rule 3. Layer responsibilities

**adapters** — clients for external services (`telegramApiClient`).
- Only HTTP requests and response parsing (`setWebhook`, `sendMessage`, `sendPhoto`, `getRate`, `getCurrentWeather`, `getJoke`, `getRandomImageUrl`).
- Check the format of a successful response (fields exist, numbers are numbers) and throw an error if it is wrong, so the user never sees `undefined` or `NaN`. An expected "not found" (unknown city, unknown currency) is returned as a value, not thrown.
- No bot logic and no reply texts.

**application** — bot scenarios (use cases), one per user scenario file `docs/use-cases/user/uc-*.puml`.
- One scenario — one file and one object literal, named after the `uc-*` file with the `UseCase` suffix: `uc-convert-currency` → `application/convertCurrencyUseCase.mjs` → `export const convertCurrencyUseCase = { ... }`. Now: `startBotUseCase`, `getCommandListUseCase`, `convertCurrencyUseCase`, `showWeatherUseCase`, `tellJokeUseCase`, `showDogPhotoUseCase`.
- The scenario itself is the object's `execute` method. It receives **only the values it needs** (`chatId`, `city`), not the whole `update` or `message`. Parameters come as **one object**: `showWeatherUseCase.execute({ chatId, city })`.
- A scenario contains all of its logic: validates input, calls adapters, catches their errors, logs, picks the right reply from its presenter and **sends** it itself through the adapter: `telegramApiClient.sendMessage(chatId, showWeatherPresenter.notFound(city))`.
- No reply texts inside use cases: only calls to methods of the scenario's presenter.

**presentation** — the connection with the user: everything the user sends us and everything we reply, plus routing (`httpServer`, `xxxRouter`).
- Receives incoming events (webhook or polling), filters updates, parses the command and its arguments, and calls `execute` of the matching use case with the parsed values.
- The router always answers Telegram `{ ok: true }`, even if a scenario failed, so Telegram doesn't resend the update.
- **All texts sent to the user** live in presenters, one per use case, named after it with the `Presenter` suffix: `showWeatherUseCase` → `presentation/showWeatherPresenter.mjs` → `export const showWeatherPresenter = { ... }`. Now: `startBotPresenter`, `getCommandListPresenter`, `convertCurrencyPresenter`, `showWeatherPresenter`, `tellJokePresenter`, `showDogPhotoPresenter`. One method per reply, named after the case (the scenario is already in the object name): `greeting(firstName)`, `commandList()`, `noCity()`, `notFound(city)`, `serviceError()`, `weather(weather)`. The command format hint is the `hint` property. Methods only build text from the values they receive. Formatting for the user (numbers) is here too, with pure functions in `presentation/helpers.mjs`.
- No business logic and no direct sending of replies.

**index.mjs** — only imports the server and calls `httpServer.start()`.

### Rule 4. Be careful with `this`

- Always call methods through the object: `telegramApiClient.sendMessage(...)`.
- When a method is passed as a callback, wrap it in an arrow function: `setInterval(() => this.poll(), this.intervalMs)`.

## Adding new functionality

1. A new Telegram request → add a method to `telegramApiClient`.
2. New bot behaviour → a new file `application/xxxUseCase.mjs` with an object `xxxUseCase` and its `execute` method, which takes one parameter object, imports its presenter and sends its reply through `telegramApiClient`. Name it after the `docs/use-cases/user/uc-*.puml` file.
3. A new type of incoming event or command → add a branch in `telegramRouter.handleMessage` that calls `xxxUseCase.execute(...)`.
4. A new reply to the user → add a method to the scenario's presenter (`presentation/xxxPresenter.mjs`; for a new scenario, a new presenter object). Never write reply texts in use cases or in routes.
5. A new external service → a new object literal in `adapters/`.
6. A new group of HTTP routes → a new object literal in `presentation/` (`xxxRouter.mjs`, with `app` and `setupRoutes()`, called at the bottom of the module), mounted in `httpServer.setupRoutes()` with one line: `this.app.route('/prefix', xxxRouter.app)`.

## Style

- Keep the code as simple and clear as possible, as befits a learning project. Don't add abstractions (ports, DI, entities, etc.) until asked.
- Code comments in Russian, short.
- No semicolons, single quotes, 2-space indentation.
