# Familis Registry

Shared React components, building blocks and brand foundations for Familis projects, distributed as source through the shadcn registry protocol. One command gives a project the Familis colors, fonts and logo. [DESIGN.md](DESIGN.md) describes the foundations and the rules for composing interfaces with them.

The catalog runs on **TanStack Start** and **Nitro**. Components use **shadcn/ui with Base UI** and **Tailwind CSS v4**, with **Storybook** for documentation, interaction tests, and accessibility checks. **Oxfmt** and **Oxlint** handle formatting and linting, with the new **@shadcn/lint** plugin registered.

## Development

Use Node.js 22.12+ (Node.js 24 recommended) and the pnpm version declared in `package.json`.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. The development command builds registry payloads before starting Vite. Run `pnpm registry:build` again after changing registry source while the server is running.

```sh
pnpm storybook
```

Storybook runs at http://localhost:6006 with light and dark theme controls. Its navigation has two sections:

- **Design**: Logo, Color, Radius, Typography, Spacing, and Shadow, using the actual CSS tokens.
- **UI**: every available Base UI component, with Familis compositions under **UI / Blocks** and reusable hooks under **UI / Hooks**.

The reusable blocks include:

- **Data table**: composable TanStack Table v9 content, toolbar, sortable headers and pagination with filtering, column visibility and row selection.
- **Sortable data table**: optional controlled row reordering with mouse, touch, keyboard activation and cancellation.
- **Heading**: page (`h1`) or section (`h2`) title, optional description and action slot.
- **Empty state**: an explanation, optional icon and action for empty screens.
- **Metric card**: a formatted dashboard value, comparison trend and optional footer.
- **Settings panel**: controlled boolean preferences with labels, descriptions and disabled states.
- **Search toolbar**: controlled search, clear and focus restoration, loading indicator, result announcement and action slots.
- **Confirmation dialog**: asynchronous confirmation with pending state, duplicate submission protection and retry after failure. Supports controlled or internal open state.

Typography uses **Manrope** for headings, **Inter** for body and UI content, **JetBrains Mono** for code and commands, and **Source Serif 4** for optional editorial content. Variable fonts are bundled locally through Fontsource, including Inter and Source Serif 4 italics. The shared Tailwind tokens are `font-heading`, `font-sans`, `font-mono`, and `font-serif`; semantic HTML headings use Manrope automatically, and `code`, `kbd`, `samp` and `pre` use JetBrains Mono. The [Familis style](#apply-the-familis-style) installs the same palette, fonts and rules in other projects.

The homepage includes interactive block previews, font and palette samples, and searchable component and hook catalogs. Its theme follows the system preference until a choice is saved locally. The header uses the `Logo` component, which follows the light and dark themes.

All authored registry content lives under `registry/familis/`, grouped by concern:

```text
registry/familis/
  blocks/           # Familis compositions and their colocated stories
  brand/            # Familis logo and its stories
  lib/              # Shared modules installed with hooks, such as the code highlighter
  ui/               # Upstream primitives and their stories
    hooks/          # Shared UI hooks
  tokens/           # Shared CSS tokens and their stories
```

Sources and stories are colocated; only the source files declared in `registry.json` are installed into consumers. Internal imports use `@/registry/familis/`, following the [shadcn registry guidelines](https://ui.shadcn.com/docs/registry/getting-started#guidelines). The UI and hook aliases in `components.json` point to the authored registry folders, so the CLI discovers the existing primitives and installs upstream additions alongside them. TypeScript and Vite resolve the same `@/registry` path. The CLI rewrites these imports to each consumer's configured aliases during installation. Story examples are ordinary React components defined at module scope in `.stories.tsx`; hooks stay inside those components. This follows [Storybook CSF rendering](https://storybook.js.org/docs/writing-stories) and the [React rules of Hooks](https://react.dev/reference/rules/rules-of-hooks).

Each component has a rendered example. Familis source includes accessibility fixes for fallback/keycap text contrast, destructive variants, combobox button names, and decorative command separators. Input OTP keeps its uncontrolled value itself, because `input-otp` forwards `defaultValue` to the input it controls. The mobile hook uses an SSR-safe media-query subscription, and Carousel removes both event subscriptions on unmount. Button includes appearance, size, icon, pending, and disabled states. Interaction tests cover buttons, accordion expansion, checkboxes, dialog dismissal and focus restoration, selection, carousel navigation, sidebar collapse, forms, questionnaires, notifications, messages, code copying, trace expansion, code highlighting, and Familis blocks. Every story runs accessibility checks.

The current upstream index lists 65 UI entries, and this registry publishes 63 of them. The legacy `form` entry has no Base UI source; **UI / Form** demonstrates a native React form composed with `Field`, rather than exposing an unavailable API. `sonner` is left out because Familis notifications use the Base UI `toast` item: see [DESIGN.md](DESIGN.md).

Storybook uses a separate Vite configuration so Start and Nitro do not run inside the component workshop.

## Dependency updates

Use [taze](https://github.com/antfu-collective/taze) to select dependency updates interactively, write the selected versions, and run pnpm install to update the lockfile:

```sh
pnpm deps:update
```

By default, updates stay within the declared version ranges and pinned dependencies are skipped. To also consider major releases, run `pnpm deps:update major`; add `--include-locked` to include pinned dependencies. Taze also checks GitHub Actions. Run the validation commands after applying updates.

[Dependabot](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference) checks npm dependencies (including pnpm manifests and lockfiles) and GitHub Actions every Monday at 09:00 Europe/Brussels. Minor and patch npm updates are grouped into one pull request; major updates have separate pull requests. GitHub Actions updates are grouped together. Pull request titles and commits follow Conventional Commits. The configuration lives in `.github/dependabot.yml` and takes effect once it is pushed to the default branch.

## Using the registry

### Apply the Familis style

Create a new TanStack Start project with the Familis style:

```sh
pnpm dlx shadcn@latest init --template start --base base Familis-co/registry/familis
```

In an existing project already initialized with shadcn and **Base UI**, apply it instead:

```sh
pnpm dlx shadcn@latest add Familis-co/registry/familis
```

`familis` is a `registry:base` item. It installs:

- **Colors**: the Familis palette for the light and dark themes, including chart and sidebar colors, and the radius.
- **Fonts**:
  - Inter for the document (`font-sans`)
  - Manrope for `h1` to `h6` (`font-heading`)
  - JetBrains Mono for `code`, `kbd`, `samp` and `pre` (`font-mono`)
  - Source Serif 4 wherever `font-serif` is used
  - italics for Inter and Source Serif 4
- **Logo**: the `Logo` component with `wordmark`, `name` and `symbol` variants, in Familis blue in the light theme and the foreground color in the dark theme.
- **Configuration**: with `init`, the `base-nova` style and Lucide icons in `components.json`, so later upstream components also use Base UI.

The fonts are `registry:font` items (`font-inter`, `font-manrope`, `font-jetbrains-mono`) that can also be installed on their own. In Next.js, the CLI loads them with `next/font` in the root layout. Other frameworks get self-hosted Fontsource packages. Source Serif 4 is loaded by the style itself because shadcn applies a font without a selector to the whole document, and serif text is opt-in.

Applying the style to an existing project overwrites its theme variables. The CLI does not remove the previous font: delete its `@import` and dependency (for example Geist) afterwards.

### Directly from GitHub

Install a Familis component from this public repository:

```sh
pnpm dlx shadcn@latest add Familis-co/registry/logo
pnpm dlx shadcn@latest add Familis-co/registry/metric-card
pnpm dlx shadcn@latest add Familis-co/registry/settings-panel
pnpm dlx shadcn@latest add Familis-co/registry/search-toolbar
pnpm dlx shadcn@latest add Familis-co/registry/confirmation-dialog
pnpm dlx shadcn@latest add Familis-co/registry/empty-state
pnpm dlx shadcn@latest add Familis-co/registry/data-table
pnpm dlx shadcn@latest add Familis-co/registry/input-phone
pnpm dlx shadcn@latest add Familis-co/registry/heading
pnpm dlx shadcn@latest add Familis-co/registry/sortable-data-table
pnpm dlx shadcn@latest add Familis-co/registry/button
pnpm dlx shadcn@latest add Familis-co/registry/dialog
pnpm dlx shadcn@latest add Familis-co/registry/lightbox
```

GitHub registry addresses read the root `registry.json` and its source files, so this method works without a deployed catalog. Pin an address to a release tag or commit for reproducible installations: `Familis-co/registry/metric-card#<ref>`.

Internal registry dependencies point back to Familis GitHub addresses so installation uses the same primitives previewed here. The CLI installs the declared npm and registry dependencies and rewrites imports to the consumer's aliases. Registry components use ordinary React props, links, and callbacks, so they can be used in other React frameworks too. The initial primitives target Base UI; check compatibility before installing into a Radix or React Aria design system.

### From a hosted registry

The app serves the catalog at `/r/registry.json` and items at `/r/{name}.json`. To try it locally in a consuming project:

```sh
pnpm dlx shadcn@latest registry add '@familis=http://localhost:3000/r/{name}.json'
pnpm dlx shadcn@latest add @familis/metric-card
```

Replace the local origin with the registry's deployed public origin for shared use. `@familis` is a project-configured namespace; it is not registered in the official shadcn index.

```sh
pnpm dlx shadcn@latest list http://localhost:3000/r/registry.json
pnpm dlx shadcn@latest view http://localhost:3000/r/metric-card.json
```

### Data tables and phone numbers

`data-table` exports `DataTable`, with column definitions typed against the exported
`DataTableFeatures` from the `use-data-table` hook. Define columns with
`createColumnHelper<DataTableFeatures, YourRow>()` and `helper.columns([...])`.
Pass `columns`, `data`, and an accessible `label`. Set `filterColumn` to a column ID
with `filterFn: "includesString"`; sortable columns can use `sortFn: "text"`,
`"alphanumeric"`, or `"basic"`. Use `enableSelection`, a stable `getRowId`, and
`onSelectionChange` to receive a map of selected row IDs. Pagination and filtering
run on the supplied data in the browser. Custom cells can contain row actions.

`use-data-table` is independently installable as a registry hook. It exports
`useDataTable`, `dataTableFeatures`, and `DataTableFeatures` from the consuming
project's hooks directory. Installing `data-table` also installs this hook.

```sh
pnpm dlx shadcn@latest add Familis-co/registry/use-data-table
```

For custom compositions, `useDataTable` accepts TanStack options and returns the
instance for `DataTableView`, `DataTableContent`, `DataTableToolbar`, and
`DataTablePagination`. These components are exported from their individual files.
`DataTableColumnHeader` adds sorting to custom column headers; custom headers are
rendered unchanged, so their buttons are never nested inside another button.
`DataTable` and `DataTableView` accept `toolbar` and `pagination` slots, either
React nodes or functions of the table instance; `null` hides that slot. The toolbar
also accepts children for filters, bulk actions, or other controls. `renderRow` and
`wrapRows` allow custom row rendering and context providers; `DataTableRow` renders
shared selection and cells and accepts native row props, a ref, and `leadingCell`.
Use `leadingHeader` to pair a leading cell with a header. Keep data and
column definitions stable between renders.

For server data, use `useDataTable` with `manualPagination`, `rowCount`, controlled
`state.pagination`, and `onPaginationChange`. Fetch the requested page in the
consuming app. `manualSorting` and `manualFiltering` can likewise delegate work to
the server. Storybook includes compositions, controlled server pagination, editable cells,
row details and tabs. Custom cells and slots keep these concerns in the consuming
app instead of coupling them to a fixed record schema.

Install `sortable-data-table` for the optional dnd-kit integration. `SortableDataTable`
requires stable, unique string IDs through `getRowId`, controlled `data`, and
`onDataChange`. Reordering works within the visible page and emits the entire
reordered data array. It is disabled while sorting or filters are active, so visual
order cannot conflict with source order. The parent persists changes. Keyboard
users focus a handle, press Space, use arrow keys, then press Space to commit or
Escape to cancel. The base `data-table` item does not install dnd-kit.

`heading` exports `Heading`: `default` renders `h1`, `small` renders `h2`, and
`children` supplies actions. It accepts native header props and layout `className`.
The parent controls vertical spacing with `gap`; the heading has no implicit margin.

`input-phone` exports the controlled `InputPhone` component. Pass `value` and
`onChange`, then associate it with a `FieldLabel` through `id`. It defaults to Belgium;
configure `defaultCountry`, `countries`, `labels`, and `countryLabel` as needed.
The callback returns an E.164 string (for example `+32470123456`) or `""` when cleared.
A field that holds only a trunk prefix or a calling code, such as `0` or `+32`, also
returns `""`. With `required`, the browser blocks such a field too, with `requiredMessage`
(default "Enter a phone number."). Clearing the number keeps the chosen country. Partial
numbers are emitted too: validate with `isValidPhoneNumber` from `react-phone-number-input`
before submission. Resetting a native `<form>` clears text typed without a number and the
chosen country; a number held in `value` stays, since the parent controls it. A reset made in
code cannot clear a field that holds only a calling code by setting `value` to `""`, because
its value is already `""`: give it a new `key` on each reset, for example a counter. Native input props, including `name`, `required`, `disabled`, `readOnly`,
`aria-invalid`, and an input ref, are supported.

### Lightbox

`lightbox` exports `Lightbox`, `LightboxTrigger`, `LightboxContent`, `LightboxTitle`, and
`LightboxClose`. It is a Base UI dialog whose content covers the viewport and always uses
the dark theme, so photos, videos, and documents look the same in light and dark apps.
`LightboxContent` is an empty flex container: compose the header, close button, and media
inside it, and use `className` for layout. Include a `LightboxTitle` to name the dialog for
assistive technology, and an accessible name on icon-only triggers and close buttons.

### Remote pagination adapter

`use-remote-data-table` exports `useRemoteDataTable`, independently of the table block.
It converts `{ metadata: { total, perPage, currentPage, lastPage } }` into controlled
TanStack options. Metadata can contain numeric strings. `current: { page, perPage }`
takes priority over response metadata while a request is in flight. `visit` receives
1-based pages; changing the page size requests page 1, and unchanged pagination
does not request again. Invalid numeric metadata falls back to safe defaults.

```tsx
const remote = useRemoteDataTable({
  data: response,
  current: { page, perPage },
  visit: ({ page, perPage }) => updateQuery({ page, perPage }),
  sorting: { state: sorting, onChange: handleSortingChange },
})
const table = useDataTable({ columns, data: response?.data ?? [], ...remote })
return <DataTableView table={table} label="Families" loading={isFetching} />
```

The caller owns fetching, URL/query state, and any reset/refetch after sorting.
The adapter enables manual pagination and sorting; without a sorting handler,
headers are not sortable. It exposes the total row count for the pagination footer
and keeps the requested page within the reported page count. Merge additional
controlled slices into `state` when supplying selection or filters. Remote filters
remain the caller's concern; set `manualFiltering` when the server handles them.

```sh
pnpm dlx shadcn@latest add Familis-co/registry/use-remote-data-table
```

### Installing hooks

Hooks are individual `registry:hook` items installed into the consumer's configured hooks directory:

```sh
pnpm dlx shadcn@latest add Familis-co/registry/use-data-table Familis-co/registry/use-remote-data-table Familis-co/registry/use-debounce Familis-co/registry/use-highlighted-code Familis-co/registry/use-idle Familis-co/registry/use-long-press Familis-co/registry/use-mobile Familis-co/registry/use-mobile-navigation Familis-co/registry/use-speech-recognition
```

| Item                     | Export                               | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `use-debounce`           | `useDebounce(value, delay)`          | Returns the initial value immediately, then the latest value after `delay` ms without changes. Supports function values without treating them as state updaters.                                                                                                                                                                                                                                                            |
| `use-highlighted-code`   | `useHighlightedCode(code, language)` | Highlights code with Shiki's JavaScript engine and returns one React node per line for `CodeBlockLine`, plain lines until the language loads. While code streams, only new lines are tokenized. `lib/highlighter.tsx` lists the languages and exports `highlightCode` for server rendering. Installed with `code-block`.                                                                                                    |
| `use-idle`               | `useIdle(ms = 60_000)`               | Returns `true` after `ms` without mouse, keyboard, touch, wheel, or resize activity. Resumes immediately on activity or when the document becomes visible.                                                                                                                                                                                                                                                                  |
| `use-long-press`         | `useLongPress(callback, options)`    | Spread the returned mouse and touch handlers onto a target. The threshold defaults to 400 ms. Supports `onStart`, `onFinish`, and `onCancel`; ignores secondary mouse buttons and multiple touches, and clears timers on cancellation, threshold changes, and unmount.                                                                                                                                                      |
| `use-mobile`             | `useIsMobile()`                      | Returns whether the viewport is narrower than 768 px. Uses an SSR-safe media-query subscription and returns `false` on the server.                                                                                                                                                                                                                                                                                          |
| `use-mobile-navigation`  | `useMobileNavigation()`              | Returns a stable callback that removes the body's inline `pointer-events` property. Call it when completing navigation.                                                                                                                                                                                                                                                                                                     |
| `use-speech-recognition` | `useSpeechRecognition(options)`      | Dictates through the Web Speech API. Returns `isSupported` (`false` on the server), `isListening`, the accumulated `transcript`, the current `interimTranscript`, the latest `error`, and `start`, `stop`, `abort`, and `reset`. Options `lang`, `continuous`, and `interimResults` apply on the next `start`; `onResult` receives each final phrase and `onError` each failure except manual aborts. Requires React 19.2+. |

`use-speech-recognition` reports `isSupported` when the browser exposes the API, but some browsers cannot reach a recognition service. Chromium sends audio to Google's servers, which only Google Chrome is keyed to use, so Electron apps and other Chromium builds fail immediately with a `network` error. Treat `network`, `not-allowed`, and `service-not-allowed` as unavailable recognition and offer a text fallback rather than a retry. Firefox does not expose the API, so `isSupported` is `false` there.

## Adding components

1. Add portable source under `registry/familis/blocks/<name>/` and import shared primitives through `@/registry/familis/ui/<name>`. Use `components/`, `hooks/`, and `lib/` subdirectories when an item contains multiple files. Keep application routing, server code, and environment access in `src/`.
2. Add a colocated `.stories.tsx` file showing relevant states and interactions. For upstream primitives, add the story to `registry/familis/ui/<name>.stories.tsx`; standalone hooks and their stories live in `registry/familis/ui/hooks/`. Define composed examples in the story module at module scope.
3. Add the item to the root `registry.json`. Declare every npm dependency and shadcn dependency. Bare dependency names refer to official shadcn items; use a GitHub address or configured namespace for other Familis items.
4. Add its Storybook ID to the item's metadata. The catalog lists UI and hook entries automatically; add a live preview in `src/routes/index.tsx` for a new Familis block.
5. Run the registry build and validation commands below. Verify installation in a separate consuming project before publishing a release.

The registry build cleans and generates `public/r/`, so removed items no longer have an installable payload. This directory is ignored by Git and rebuilt for development and production. Stories are documentation, and are intentionally excluded from installable payloads. Use `components/`, `hooks/`, and `lib/` subdirectories when a block needs multiple source files.

### Changing brand foundations

The app stylesheet `src/styles.css`, the `familis` and `font-*` items in `registry.json`, and the frontmatter of `DESIGN.md` describe the same brand. Change them together: `pnpm test:registry` fails when the colors, radius, font families, Fontsource imports or font rules differ. After a color change, also update the contrast table and Known Gaps in `DESIGN.md`, which are measured by hand. It also requires every font item and brand component under `registry/familis/brand/` to be a dependency of the style.

Give each new font item a `selector` unless it is the document font. The CLI combines selector-less fonts into a single `@apply` on `html`, where Tailwind keeps the alphabetically last utility, so a second one would replace Inter everywhere. When a font item imports extra CSS, such as italics, list that package in its `dependencies` as well: Next.js projects do not install `font.dependency` because they use `next/font`.

## Validation

```sh
pnpm build
pnpm check
pnpm storybook:build
pnpm exec playwright install --no-shell chromium
pnpm test:stories
pnpm test:smoke
```

The tests are three [Vitest projects](https://vitest.dev/guide/projects) declared in `vitest.config.ts`:

| Command              | Project     | Checks                                                                                                                                                                                                                                                         |
| -------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:registry` | `registry`  | What the shadcn CLI does not validate: every import of a file is a declared npm or registry dependency, dependency ranges include the versions installed here, each item has a story, and the Familis style and the `DESIGN.md` tokens match `src/styles.css`. |
| `pnpm test:stories`  | `storybook` | Every story in Chromium, with interaction and accessibility checks.                                                                                                                                                                                            |
| `pnpm test:smoke`    | `smoke`     | The production Nitro server from `.output/`: SSR of the catalog, `/api/health`, the `noindex` header, registry payloads, hosted Storybook, and missing-item handling.                                                                                          |

`pnpm check` runs formatting, lint, TypeScript, `shadcn registry validate`, and `pnpm test:registry`. It reads source only, so it needs no build. `pnpm test:smoke` starts the Node output: build first with the default or `node-server` preset. Set `SMOKE_URL` to run the same tests against a server that is already running, which is how `CD` checks the Cloudflare build of each pull request. CI runs these checks on pull requests and pushes to `main`; production deploys only after they pass.

Consumers resolve the dependency ranges in `registry.json` themselves. `pnpm test:registry` fails when a range excludes the version installed here, because the source would ship against a release its stories never ran on. After a dependency update, this affects exact pins and `0.x` ranges such as `recharts` and `cn`: update their entries in `registry.json` in the same change.

For source changes, use `pnpm format` and `pnpm lint:fix` before validation.

### Design-system lint policy

`@shadcn/lint` is registered through `jsPlugins` in `.oxlintrc.json` and enforces two rules of [DESIGN.md](DESIGN.md) as part of `pnpm lint`:

| Rule                   | Policy                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `shadcn/no-raw-colors` | Everywhere. Color with theme roles such as `bg-primary`, never the Tailwind palette.                                       |
| `shadcn/no-restyle`    | `className` on a component is for layout only. `CardContent` and `CardFooter` are containers, so they also accept `gap-*`. |

`shadcn/no-restyle` is off under `registry/familis/ui/`: primitives compose and restyle each other by design, and their stories follow upstream examples. Each message ends with a pointer to `DESIGN.md`, set through `settings.shadcn.note`.

The other rules stay off. `no-arbitrary-values` reports about 180 upstream class names in the primitives, `no-unknown-classes` flags marker classes that carry no CSS on purpose, and `no-inline-styles` rejects the dynamic values that drag-and-drop and the token stories need. When a component needs a new exception, add a contract to `shadcn/no-restyle` rather than disabling the rule for a file.

See the [available rules](https://github.com/shadcn-ui/lint#rules) and [configuration guide](https://github.com/shadcn-ui/lint/blob/main/docs/design-systems.md). The Oxlint JavaScript plugin API is currently experimental.

## Deployment

Search indexing is disabled through the root robots meta tag and a site-wide `X-Robots-Tag: noindex, nofollow` response header, including registry JSON and hosted Storybook assets. `robots.txt` permits crawling so search engines can read these directives, following [Google's noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

Nitro's Vite integration builds the app for different providers from the same Start source. It currently uses the Nitro 3 beta; its exact version is pinned in `package.json` and the lockfile.

For a Node server:

```sh
NITRO_PRESET=node-server pnpm build
pnpm start
```

The complete deployable output is `.output/`. Set `HOST` and `PORT` at runtime as needed. For other supported providers, select the appropriate `NITRO_PRESET` at build time (for example `vercel` or `netlify`) and deploy the output that preset emits. Provider output shapes differ; `pnpm start` is for the Node output. The Node server is verified by CI's smoke check, and Cloudflare Workers is the deployed target.

### Cloudflare Workers

The production site runs as the `familis-registry` Worker on the `registry.familis.care` custom domain. The Worker settings live in the `cloudflare.wrangler` block of `vite.config.ts`; Nitro writes them to `.output/server/wrangler.json` during a Cloudflare build, and `.wrangler/deploy/config.json` points Wrangler at that file.

```sh
NITRO_PRESET=cloudflare_module pnpm build
pnpm exec wrangler dev     # run the Worker locally in workerd
SMOKE_URL=http://localhost:8787 pnpm test:smoke  # smoke-test that local Worker
pnpm exec wrangler deploy  # deploy with your own Cloudflare credentials
```

The `CD` workflow in `.github/workflows/cd.yml` deploys to Cloudflare, separately from the `CI` workflow:

- When `CI` succeeds for a push to `main`, the same commit deploys to production, then the workflow waits for `https://registry.familis.care/api/health` to report `ok`.
- A pull request from this repository uploads, in parallel with `CI`, a Worker version without deploying it, under the `pr-<number>` preview alias, and comments its URL on the pull request. It then runs `pnpm test:smoke` against that version, so a build that only breaks on Workers fails the pull request. Preview URLs use the account's `workers.dev` subdomain; production is only served on the custom domain.

The workflow reads the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets. Create the token from Cloudflare's **Edit Cloudflare Workers** template, scoped to the Familis account and the `familis.care` zone so Wrangler can manage the custom domain. The first production deployment creates the Worker, its custom domain, and enables preview URLs, so previews only work after one deployment from `main`. Pull requests from forks and Dependabot receive no secrets and skip the preview.

Bump `compatibility_date` in `vite.config.ts` deliberately, after checking the [compatibility flags](https://developers.cloudflare.com/workers/configuration/compatibility-flags/) it enables.

`pnpm build` also builds Storybook into `storybook-static/`, and Nitro ships it as public assets under `/storybook/` (for example https://registry.familis.care/storybook/). The app links there by default in production; set `VITE_STORYBOOK_URL` before building to point at a Storybook hosted elsewhere. Development links to http://localhost:6006.

GitHub installations are available as soon as the repository is public, independently of the Cloudflare deployment.

References: [TanStack Start hosting](https://tanstack.com/start/latest/docs/framework/react/guide/hosting), [shadcn registries](https://ui.shadcn.com/docs/registry/getting-started), [Storybook React/Vite](https://storybook.js.org/docs/get-started/frameworks/react-vite).

## Contributing

Use English for code, documentation, branch names, commits, and pull requests. Create branches such as `codex/add-metric-card` and use Conventional Commits, for example `feat(registry): add metric card`.

[Lefthook](https://lefthook.dev/) installs Git hooks automatically during `pnpm install`. The `pre-commit` hook runs `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` in parallel across the project. These checks do not modify or stage files; use `pnpm format` and `pnpm lint:fix` to fix reported issues before committing.

The Lefthook installation script is explicitly allowed in `pnpm-workspace.yaml`. If dependencies were installed with `--ignore-scripts`, install the hooks manually:

```sh
pnpm exec lefthook install
```

Lefthook's npm installer skips hook installation when `CI=true`. The GitHub Actions workflow also sets `LEFTHOOK=0` to disable hook execution and keeps running all validation commands explicitly. Use these environment variables for other CI/CD providers too. Production deployments use `.output/` and do not need Lefthook or Git hooks.

## License

MIT. See [LICENSE](LICENSE). The shadcn/ui component source is also MIT licensed; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
