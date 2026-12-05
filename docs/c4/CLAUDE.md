# Rules for C4 diagrams

Rules for agents and people who create or edit the diagrams in this folder.

## Files

- Each C4 level is a separate numbered file: `01-context.puml`, `02-container.puml`, `03-component.puml`.
- If there are many scenarios and the level 3 diagram gets heavy, it may be split into files
  `03-component-<scenario file name>.puml`, one per file in `docs/use-cases/user/`
  (`uc-show-weather.puml` → `03-component-uc-show-weather.puml`). The single `03-component.puml` is then removed.
  Each such diagram shows the shared part (ngrok, `index.mjs`, `httpServer`, `telegramRouter`, `telegramApiClient`,
  configuration, Telegram) plus only this scenario's modules: its use case, its presenter and the external adapters it uses.
  Configuration arrows come only from the modules on that diagram. The README links every file in a table
  "scenario → diagram".
- Next to them is `README.md`: for each level, a short explanation, a link to the file and a "Что важно" section.
  If a diagram changes in meaning, the README is updated along with it.
- Diagrams are written in [C4-PlantUML](https://github.com/plantuml-stdlib/C4-PlantUML).
- Previous versions are kept in `archive/vN/` (the `.puml` files and `README.md` as they were). They are not edited.
  Before a change in meaning, copy the current files into the next `archive/vN/`.

## `.puml` file structure

The blocks in a file always come in the same order:

```
@startuml C4_<Level>
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_<Level>.puml

LAYOUT_WITH_LEGEND()

title Level N. <Level> — <what is shown>

' 1. People and external systems
' 2. System / container boundary with elements inside
' 3. Relationships Rel...
' 4. Layout hints Lay_... (if needed) with a comment
@enduml
```

- The library `!include` matches the level: `C4_Context`, `C4_Container`, `C4_Component`.
- Always include `LAYOUT_WITH_LEGEND()` and a `title` of the form `Level N. <Level> — <what is shown>`.
- Indent 2 spaces inside boundaries.
- **A boundary's closing `}` always goes on its own line.** If it ends up at the end of an element's line
  (`Component(...)  }`), PlantUML can't tell where the boundary ends and fails with an error
  on the first relationship line, far from the real cause.

## Language

- Names, descriptions and arrow labels on diagrams are **in English**.
- Comments in `.puml` (`' ...`) and the README text are **in Russian**, short.

## What each level shows

**Level 1. Context** — the bot as a single system (`System`), the user (`Person`) and external services (`System_Ext`).
No technical details inside the bot.

**Level 2. Container** — the runnable parts inside a `System_Boundary`: the ngrok tunnel, the Node.js application,
the configuration (`ContainerDb`). Each container states its technology: `"Node.js, Hono, @hono/node-server"`.

**Level 3. Component** — the application's modules inside a `Container_Boundary`:

- Layers are nested `Boundary(presentation | application | adapters, ...)`, ordered
  **presentation → application → adapters** from top to bottom, as in the project's architecture rules.
- `index.mjs` is a separate component inside the container, outside the layers.
- A component is named the same as the object in code: `httpServer`, `telegramRouter`, `startBotUseCase`, `telegramApiClient`.
- The `application` layer has one component per user scenario file in `docs/use-cases/user/`
  (`uc-start-bot` → `startBotUseCase`), as in the code: each is a separate object with the `execute` method.
  The technology is `"Object, execute()"`, the description starts with the file name.
- A component's technology says what kind of module it is: `"Object, Hono"`, `"Object, fetch"`, `"Entry point"`.
- The description says what the module does, or lists its methods: `"setWebhook, sendMessage"`.
- External systems are `System_Ext`, with the API address in the description: `"api.telegram.org"`.
  Containers from level 2 that live outside the application (ngrok) are `Container_Ext`.
  The configuration (`.env`, `../../src/config.mjs`) is `ContainerDb_Ext`, with arrows from the components that read each value.
- Pure helper functions (`helpers.mjs`) are not shown on the diagram, to keep it uncluttered.

## Relationships

- **Relationships must match the code.** Before drawing an arrow, check in the code who actually calls whom.
  Example: ngrok forwards the request to the port of the Node server started by `httpServer`, and only `httpServer.app`
  passes `/telegram/*` on to `telegramRouter.app`. So the arrow goes `tunnel → httpServer`, not `tunnel → telegramRouter`.
- An arrow points from the caller to the callee.
- The label says what is passed or called: a method name (`sendMessage(chatId, text)`), an HTTP request
  (`GET /current.json`) or a short phrase. Keep labels short.
- The protocol goes in the fourth argument: `"HTTPS, JSON"`, `"HTTP"`. Omit it for in-process calls.

## Layout

- Set arrow direction with `Rel_D` / `Rel_R` / `Rel_L` / `Rel_U`. Use `Rel_D` between layers,
  so the layers stack on top of each other on their own.
- If that's not enough, line the layers up with hidden links between boundaries, with a comment:

  ```
  ' Слои друг под другом: presentation → application → adapters
  Lay_D(index, presentation)
  Lay_D(presentation, application)
  Lay_D(application, adapters)
  ```

- Don't add `Lay_*` for a pair of elements that already has a `Rel_*`: the direction is already set.
- The argument order in `Lay_L` / `Lay_R` is easy to mix up. After the change, check the preview:
  if the element moved the wrong way, swap the arguments.
- A labelled arrow between two elements **in the same row** arches over them:
  that's how Graphviz draws such links. Neither a shorter label nor `skinparam nodesep` fixes it.
  If the arrow must be straight, place the elements one above the other (`Rel_D`).
- Don't change the line shape: arrows stay curved, as by default.
  `skinparam linetype ortho` and `polyline` were tried and rejected.
- PlantUML doesn't let you set a label's position relative to its arrow (above, below).
- A boundary's height or width can't be set directly; only relationship directions and `Lay_*` affect the layout.

## Making changes

- One change, one check in the preview (WebStorm: the PlantUML Integration plugin). Don't make several
  layout changes at once: if the diagram breaks, you won't know which one caused it.
- If the preview shows an error, first look at the lines before it: usually it's a missing
  or misplaced `}` or a bracket in a macro.
- When removing an element, also remove all its relationships (`Rel`, `Lay`), then check that the boundary's `}`
  is still on its own line.
- If a change isn't wanted, revert exactly that change and leave the rest alone.
- Rendering needs internet access: the C4 library is pulled in with an `!include` by URL.
