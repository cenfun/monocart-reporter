# Reporter options {#reporter-options}

Pass a [`MonocartReporterOptions`](./types.md#monocartreporteroptions) object as the second item in the reporter tuple in [Playwright config](./get-started.md#playwright-config). The outline links to individual options. Defaults below reflect the [runtime configuration](https://github.com/cenfun/monocart-reporter/blob/main/lib/default/options.js); `null` or `undefined` means the option is unset.

Use a dedicated output directory: [clean](#clean) is enabled by default.

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: 'Checkout E2E',
            outputFile: './artifacts/checkout/index.html'
        }]
    ]
};
```

The snippets below are properties of this options object.

## Report output {#report-output}

The HTML file embeds compressed report data. Open it directly or serve the report directory. Enable [JSON](#json) for a separate data file or [ZIP](#zip) to package a run for merging.

### `name` {#name}

- **Type:** `string`
- **Default:** `""`

Sets the report title. If empty, the reporter tries `config.name`, then `metadata.name`, then `"Test Report"`. The main report and merge API use `name`; [network reports](./network.md) use `title`.

Test reports and attached network reports share Open Graph/Twitter metadata: titles use the main report’s `name` or the network report’s `title`, while descriptions and the hosted preview image introduce Monocart Reporter. No fixed page URL is set. These tags affect link previews, not the report UI.

```js
name: 'Checkout E2E'
```

### `logo` {#logo}

- **Type:** `string`
- **Default:** `null`

Image URL for the report logo. Use a data URL to keep the image available offline.

```js
logo: 'https://example.com/assets/logo.svg'
```

### `outputFile` {#outputfile}

- **Type:** `string`
- **Default:** `"./monocart-report/index.html"`

Path to the HTML report, relative to the working directory for relative paths. The parent directory is the report output directory. Use a separate directory for each concurrent job.

```js
outputFile: './artifacts/checkout/index.html'
```

### `clean` {#clean}

- **Type:** `boolean`
- **Default:** `true`

Clears the output directory before generating a report. **Do not share it with source files, downloaded shards or other workers.** Set this to `false` to retain previous files; matching filenames can still be overwritten.

```js
clean: false
```

### `json` {#json}

- **Type:** `boolean`
- **Default:** `true`

Writes a separate JSON file alongside the HTML report. Keep it for [trend history](./trend.md) or [merging](./merge.md#merge-api). Disabling it does not remove the data embedded in HTML.

```js
json: false
```

### `zip` {#zip}

- **Type:** `boolean | string | { outputFile?: string; clean?: boolean }`
- **Default:** `false`

Use `zip: true` to create a ZIP next to the HTML file with the same base name, or `zip: './artifacts/shard.zip'` to specify a path. The object form accepts `outputFile` and `clean`. Unlike [top-level clean](#clean), `zip.clean` defaults to `false` and removes archived files **after** the ZIP is written.

For [shard merging](./merge.md#merge-cli), set a unique `SHARD_ID` for each job. This example keeps only the ZIP after archiving:

```js
zip: {
    outputFile: `./artifacts/shard-${process.env.SHARD_ID || 'local'}.zip`,
    clean: true
}
```

### `logging` {#logging}

- **Type:** `string`
- **Default:** `"info"`

Controls reporter console logs: `off`, `error`, `info` or `debug`. Use `debug` to investigate report generation.

```js
logging: 'debug'
```

## Attachments and traces {#attachments}

Screenshots and videos use relative links. Preserve the directory structure when moving a report. If the files are hosted separately, use [attachmentPath](#attachmentpath) to rewrite their URLs. To include notes or diagrams, see [Markdown attachments](./custom-fields.md#markdown-attachments).

### `copyAttachments` {#copyattachments}

- **Type:** `boolean`
- **Default:** `true`

Copies attachments into the report directory so relative links survive deployment. If Playwright already writes to that directory, no copy is needed. When disabled, keep the originals accessible.

```js
copyAttachments: false
```

### `attachmentPath` {#attachmentpath}

- **Type:** `(currentPath: string, extras: any) => string`
- **Default:** `null`

Rewrites the path used to open an attachment. `extras` provides `name`, `cwd` and `outputDir`. Returning a URL does not upload files. The example assumes relative paths and a server with the same directory layout.

```js
attachmentPath: (currentPath) => new URL(currentPath, 'https://example.com/reports/').href
```

### `traceViewerUrl` {#traceviewerurl}

- **Type:** `string`
- **Default:** `"https://trace.playwright.dev/?trace={traceUrl}"`

URL template for opening a trace. Keep the `{traceUrl}` placeholder for the trace file URL. See [custom viewers and HTTPS setup](./trace.md).

## Time and duration {#time}

### `timezoneOffset` {#timezoneoffset}

- **Type:** `number`
- **Default:** `0`

Adjusts the timestamp used for the formatted report date by the specified number of minutes. `0` applies no adjustment. The raw timestamp is unchanged.

```js
timezoneOffset: 60
```

### `locale` {#locale}

- **Type:** `string`
- **Default:** `null`

Locale used to format the report date, for example `en-US` or `zh-CN`. This does not translate test titles.

```js
locale: 'zh-CN'
```

### `durationStrategy` {#durationstrategy}

- **Type:** `'normal' | 'exclude-idle'`
- **Default:** `null`

Controls duration in [merged reports](./merge.md#merge-api). By default, the duration spans the earliest start to the latest finish. Use `exclude-idle` to omit gaps when no input run was active. Overlapping intervals count only once.

```js
durationStrategy: 'exclude-idle'
```

## Report customization {#customization}

### `groupOptions` {#groupoptions}

- **Type:** `{ group?: boolean; shard?: boolean; project?: boolean; file?: boolean; describe?: boolean; step?: boolean; merge?: boolean }`
- **Default:** `null`

Sets initial grouping in the report grid. `group` toggles grouping. `shard`, `project`, `file`, `describe` and `step` select visible levels. `merge` combines same-title groups when their parent level is hidden. Saved browser settings may override these defaults. See [step subtitles](./metadata.md#step-metadata).

```js
groupOptions: {
    group: true,
    file: false,
    step: true
}
```

### `columns` {#columns}

- **Type:** `(defaultColumns: any[]) => void`
- **Default:** `null`

Modify the supplied array in place to add, reorder or configure columns. Match column IDs to fields on the row. See [custom columns](./custom-fields.md#custom-columns), [formatters](./custom-fields.md#column-formatters) and [searchable fields](./custom-fields.md#searchable-fields).

### `customFieldsInComments` {#customfieldsincomments}

- **Type:** `boolean`
- **Default:** `true`

Reads custom fields such as `@owner` from [source comments](./custom-fields.md#fields-from-comments). For dynamically generated tests, use [setMetadata](./custom-fields.md#dynamic-fields) instead.

```js
customFieldsInComments: false
```

### `tags` {#tags}

- **Type:** `Record<string, any>`
- **Default:** `null`

Maps tag names or regular expression strings to styles. For `@smoke`, use `smoke` as the key. See [tag styling and a separate tags column](./tags.md).

### `mermaid` {#mermaid}

- **Type:** `{ scriptSrc?: string; config?: any }`
- **Default:** `null`

Enables diagrams in Markdown. `scriptSrc` points to a Mermaid browser script. Without it, the reporter tries to copy a locally installed Mermaid bundle. `config` supplies Mermaid settings. See [diagram setup](./custom-fields.md#mermaid-diagrams) and [Markdown attachments](./custom-fields.md#markdown-attachments).

## Data collection {#collection}

### `coverage` {#coverage}

- **Type:** `CoverageReportOptions`
- **Default:** `null`

Configures the global report for data collected with `addCoverageReport`. Coverage requires Node.js 22.18.0 or later. See [global coverage setup](./coverage.md#global-coverage), [coverage options](./coverage.md#coverage-options) and [merging raw data](./merge.md#merge-coverage).

### `state` {#state}

- **Type:** `{ data?: any; server?: { host?: string; port?: number }; onReceive?: (...args: any[]) => any; onClose?: (data: any, config: any) => void }`
- **Default:** `null`

Shares data between workers through a local WebSocket server. `data` sets initial values, `server` accepts `host` and `port`, `onReceive` handles worker requests and `onClose` receives the final state and Playwright config. See [global state](./state.md) and [worker messages](./state.md#worker-messages).

### `trend` {#trend}

- **Type:** `string | (() => Promise<string | any>)`
- **Default:** `null`

Loads previous results for the trend chart from a JSON path or an async callback. Keep a copy outside the cleaned output directory. See [history fields and callback examples](./trend.md).

```js
trend: './history/previous.json'
```

## Hooks {#hooks}

### `visitor` {#visitor}

- **Type:** `(data: any, metadata: any) => void`
- **Default:** `null`

Customize individual report rows. [visitor details and examples](./hooks.md#visitor)

### `onData` {#ondata}

- **Type:** `(reportData: any, rawData: any) => Promise<void>`
- **Default:** `undefined`

Edit the assembled report before writing files. [onData details and examples](./hooks.md#ondata)

### `onEnd` {#onend}

- **Type:** `(reportData: any, helper: Helper) => Promise<void>`
- **Default:** `null`

Process results after report generation. [onEnd details and examples](./hooks.md#onend)

### `onExit` {#onexit}

- **Type:** `(options: MonocartReporterOptions) => Promise<void> | void`
- **Default:** `undefined`

Run a final task before Playwright exits. [onExit details and examples](./hooks.md#onexit)
