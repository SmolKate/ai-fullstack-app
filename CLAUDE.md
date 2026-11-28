# Telegram bot: project rules

A learning Telegram bot on Node.js (ES modules, `.mjs`).

## Repository structure

- Each learning step lives in its own numbered folder: `01-simplest-bot`, `02-bot-with-scheduler`, `03-clean-architecture`, …
- A new step is a new `NN-name` folder. Earlier steps are not modified.
- The token lives in `token.mjs` at the repo root (`export const TELEGRAM_TOKEN = ...`). It is in `.gitignore`: never commit it or print it to logs.
- Run a step with `node NN-name/index.mjs`.

## Architecture (from `03-clean-architecture` onwards)

The code is split into three layers, each in its own folder:

```
NN-name/
├── index.mjs                               ← entry point, startup only
├── adapters/telegramApiClient.mjs          ← external APIs
├── application/useCases.mjs                ← bot scenarios
└── presentation/telegramPollingServer.mjs  ← receiving incoming events
```

### Rule 1. One layer — one object literal

- Each layer is **one object literal** with methods: `export const telegramApiClient = { ... }`.
- No factory functions, classes or `new`.
- State and settings are properties of the object (`offset`, `intervalMs`, `apiUrl`), accessed from methods via `this`.
- Objects are named after their content, in camelCase: `telegramApiClient`, `useCases`, `telegramPollingServer`.
- Pure, universal functions (no side effects, no `this`, not tied to this project's data) go into `helpers.mjs` inside the same layer folder, as named function exports: `export function isValidDate(value) { ... }`. The layer's object imports them from `./helpers.mjs`.

### Rule 2. Dependencies point top-down only, never passed along

- Layer order from top to bottom: **presentation → application → adapters**.
- An upper layer may import **any** lower layer directly, not only the adjacent one. For example, presentation imports both `useCases` and `telegramApiClient`.
- A lower layer **never** imports an upper one.
- Dependencies are **not passed** through parameters down the chain. Each module imports what it needs itself. The same goes for config: `telegramApiClient` imports `TELEGRAM_TOKEN` itself.

### Rule 3. Layer responsibilities

**adapters** — clients for external services (`telegramApiClient`).
- Only HTTP requests and response parsing (`getUpdates`, `sendMessage`).
- No bot logic and no reply texts.

**application** — the `useCases` object, holding all bot scenarios.
- One scenario — one method, named after the action: `echoMessage`, later e.g. `replyToCommand`, and so on.
- A method receives **only the values it needs** (`chatId`, `text`), not the whole `update` or `message`.
- A scenario contains all of its logic: builds the reply, logs, and **sends** the message itself through the adapter.

**presentation** — the entry point for incoming events (`telegramPollingServer`).
- Polls Telegram, keeps the `offset`, filters updates.
- Extracts the needed fields from an update and calls the matching `useCases` method.
- No business logic and no direct sending of replies.

**index.mjs** — only imports the server and calls `telegramPollingServer.start()`.

### Rule 4. Be careful with `this`

- Always call methods through the object: `telegramApiClient.sendMessage(...)`.
- When a method is passed as a callback, wrap it in an arrow function: `setInterval(() => this.poll(), this.intervalMs)`.

## Adding new functionality

1. A new Telegram request → add a method to `telegramApiClient`.
2. New bot behaviour → add a method to `useCases`.
3. A new type of incoming event or command → add a branch in `telegramPollingServer.poll()` that calls the right `useCases` method.
4. A new external service → a new object literal in `adapters/`.

## Style

- Keep the code as simple and clear as possible, as befits a learning project. Don't add abstractions (ports, DI, entities, etc.) until asked.
- Code comments in Russian, short.
- No semicolons, single quotes, 2-space indentation.
