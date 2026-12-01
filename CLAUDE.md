# Telegram bot: project rules

A learning Telegram bot on Node.js (ES modules, `.mjs`).

## Repository structure

- The current bot lives at the repo root, all code in `src/`. The root holds only project files: `package.json`, `.env`, `.env.example`, `docs/`, `CLAUDE.md`.
- Earlier learning steps (`01-simplest-bot` … `04-http-echo-server`) are in `archive/`. They are not modified; new work goes into `src/`.
- The token lives in `token.mjs` at the repo root (`export const TELEGRAM_TOKEN = ...`). It is in `.gitignore`: never commit it or print it to logs.
- Other settings (`PORT`, `PUBLIC_URL`, `WEATHER_API_KEY`) are in `.env` at the root, also in `.gitignore`. Keys without values are listed in `.env.example`.
- Run the bot with `npm start` from the repo root (`node --env-file-if-exists=.env src/index.mjs`). An archived step runs with `node archive/NN-name/index.mjs`.

## Architecture

The code is split into three layers, each in its own folder inside `src/`:

```
src/
├── index.mjs                               ← entry point, startup only
├── adapters/                               ← external APIs: telegramApiClient, weatherApiClient, …
├── application/useCases.mjs                ← bot scenarios
└── presentation/                           ← connection with the user
    ├── httpServer.mjs                      ← Hono server, mounts route groups
    ├── telegramRoutes.mjs                  ← incoming Telegram updates and routing
    └── telegramMessages.mjs                ← all texts sent to the user
```

### Rule 1. One layer — one object literal

- Each module of a layer is **one object literal** with methods: `export const telegramApiClient = { ... }`. This covers the layer's entry file (`httpServer`, `useCases`, each client in `adapters/`) and any extra modules inside the layer, such as Hono route groups.
- No factory functions or own classes for these modules. Library instances (`new Hono()`) are fine as object properties.
- State and settings are properties of the object (`offset`, `intervalMs`, `apiUrl`, `webhookSecret`), accessed from methods via `this`.
- Objects are named after their content, in camelCase: `telegramApiClient`, `useCases`, `httpServer`, `telegramRoutes`.
- Hono route group (`presentation/telegramRoutes.mjs`): an object with `app: new Hono()` and a `setupRoutes()` method that registers its middleware and routes on `this.app`. The module calls `telegramRoutes.setupRoutes()` itself, right after the object, so routes are registered on import. The server only mounts the group, one line per group: `this.app.route('/telegram', telegramRoutes.app)`. Don't call `setupRoutes()` anywhere else, or routes get registered twice. Settings the server also needs (like `webhookSecret`) are read from the object: `telegramRoutes.webhookSecret`.
- Pure, universal functions (no side effects, no `this`, not tied to this project's data) go into `helpers.mjs` inside the same layer folder, as named function exports: `export function isValidDate(value) { ... }`. The layer's object imports them from `./helpers.mjs`.

### Rule 2. Dependencies point top-down only, never passed along

- Layer order from top to bottom: **presentation → application → adapters**.
- An upper layer may import **any** lower layer directly, not only the adjacent one. For example, presentation imports both `useCases` and `telegramApiClient`.
- A lower layer **never** imports an upper one. **The one exception (experiment):** `useCases` imports `telegramMessages` from presentation to take reply texts. The import is marked with a comment. Don't add other upward imports.
- Dependencies are **not passed** through parameters down the chain. Each module imports what it needs itself. The same goes for config: `telegramApiClient` imports `TELEGRAM_TOKEN` itself.

### Rule 3. Layer responsibilities

**adapters** — clients for external services (`telegramApiClient`).
- Only HTTP requests and response parsing (`getUpdates`, `sendMessage`).
- No bot logic and no reply texts.

**application** — the `useCases` object, holding all bot scenarios.
- One scenario — one method, named after the action: `echoMessage`, `startBot`, `showWeather`, `convertCurrency`, and so on.
- A method receives **only the values it needs** (`chatId`, `city`), not the whole `update` or `message`.
- A scenario contains all of its logic: validates input, calls adapters, logs, picks the right reply from `telegramMessages` and **sends** it itself through the adapter: `telegramApiClient.sendMessage(chatId, telegramMessages.weatherNotFound(city))`.
- No reply texts inside `useCases`: only calls to `telegramMessages` methods.

**presentation** — the connection with the user: everything the user sends us and everything we reply, plus routing (`httpServer`, `xxxRoutes`).
- Receives incoming events (webhook or polling), filters updates, parses the command and its arguments, and calls the matching `useCases` method.
- **All texts sent to the user** live in one object `telegramMessages` (`presentation/telegramMessages.mjs`). One method per reply, named after the command and the case: `start()`, `weatherNoCity()`, `weatherNotFound(city)`, `weather(weather)`. Methods only build text from the values they receive. Formatting for the user (dates, numbers) is here too, with pure functions in `presentation/helpers.mjs`.
- No business logic and no direct sending of replies.

**index.mjs** — only imports the server and calls `httpServer.start()`.

### Rule 4. Be careful with `this`

- Always call methods through the object: `telegramApiClient.sendMessage(...)`.
- When a method is passed as a callback, wrap it in an arrow function: `setInterval(() => this.poll(), this.intervalMs)`.

## Adding new functionality

1. A new Telegram request → add a method to `telegramApiClient`.
2. New bot behaviour → add a method to `useCases` that sends its reply through `telegramApiClient`.
3. A new type of incoming event or command → add a branch in the route handler (`telegramRoutes`) that calls the right `useCases` method.
4. A new reply to the user → add a method to `telegramMessages`. Never write reply texts in `useCases` or in routes.
5. A new external service → a new object literal in `adapters/`.
6. A new group of HTTP routes → a new object literal in `presentation/` (`xxxRoutes.mjs`, with `app` and `setupRoutes()`, called at the bottom of the module), mounted in `httpServer.setupRoutes()` with one line: `this.app.route('/prefix', xxxRoutes.app)`.

## Style

- Keep the code as simple and clear as possible, as befits a learning project. Don't add abstractions (ports, DI, entities, etc.) until asked.
- Code comments in Russian, short.
- No semicolons, single quotes, 2-space indentation.
