# 报告配置项 {#reporter-options}

在 [Playwright 配置](./get-started.md#playwright-config)中，将 [`MonocartReporterOptions`](./types.md#monocartreporteroptions) 对象作为报告器元组的第二项。可从右侧目录跳转到具体选项。默认值来自[运行时配置](https://github.com/cenfun/monocart-reporter/blob/main/lib/default/options.js)，`null` 或 `undefined` 表示未设置。

请使用独立的输出目录，默认会启用 [clean](#clean)。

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

下方代码片段均为上述配置对象中的属性。

## 报告输出 {#report-output}

HTML 文件内嵌压缩后的报告数据，可以直接打开，也可以部署整个报告目录。启用 [JSON](#json) 可单独保存数据，启用 [ZIP](#zip) 可打包报告用于合并。

### `name` {#name}

- **类型：** `string`
- **默认值：** `""`

设置报告标题。留空时依次使用 `config.name`、`metadata.name`，最后回退到 `"Test Report"`。主报告和合并 API 使用 `name`，[网络报告](./network.md)使用 `title`。

报告与网络报告均包含社交分享元数据，标题分别取自 `name` 和 `title`，共用项目介绍和预览图片，不固定页面 URL。这些标签不改变报告界面。

```js
name: 'Checkout E2E'
```

### `logo` {#logo}

- **类型：** `string`
- **默认值：** `null`

报告标志的图片地址。需要离线查看时可使用内嵌的 data URL。

```js
logo: 'https://example.com/assets/logo.svg'
```

### `outputFile` {#outputfile}

- **类型：** `string`
- **默认值：** `"./monocart-report/index.html"`

指定 HTML 报告路径。相对路径以运行命令的工作目录为基准。文件所在目录就是报告输出目录，并发任务应各自使用独立目录。

```js
outputFile: './artifacts/checkout/index.html'
```

### `clean` {#clean}

- **类型：** `boolean`
- **默认值：** `true`

生成报告前清理输出目录。**不要与源码、下载的分片或其他 Worker 共用目录。** 设为 `false` 可保留已有文件，但同名文件仍可能被覆盖。

```js
clean: false
```

### `json` {#json}

- **类型：** `boolean`
- **默认值：** `true`

在 HTML 旁生成同名 JSON 文件，可用于[趋势分析](./trend.md)或[合并报告](./merge.md#merge-api)。关闭此选项不会移除 HTML 内嵌的报告数据。

```js
json: false
```

### `zip` {#zip}

- **类型：** `boolean | string | { outputFile?: string; clean?: boolean }`
- **默认值：** `false`

设置 `zip: true` 在 HTML 文件旁生成同名 ZIP，或用 `zip: './artifacts/shard.zip'` 指定路径。对象形式支持 `outputFile` 和 `clean`。与[顶层 clean](#clean) 不同，`zip.clean` 默认为 `false`，开启后在**压缩完成后**删除已归档的文件。

为方便[合并分片报告](./merge.md#merge-cli)，请为每个任务设置唯一的 `SHARD_ID`。下例在压缩后只保留 ZIP 文件：

```js
zip: {
    outputFile: `./artifacts/shard-${process.env.SHARD_ID || 'local'}.zip`,
    clean: true
}
```

### `logging` {#logging}

- **类型：** `string`
- **默认值：** `"info"`

控制报告器的控制台日志级别，可选 `off`、`error`、`info` 或 `debug`。排查报告生成问题时可使用 `debug`。

```js
logging: 'debug'
```

## 附件与 Trace {#attachments}

截图和视频使用相对链接，移动报告时请保留目录结构。如果附件单独部署，请通过 [attachmentPath](#attachmentpath) 改写地址。添加说明或图表请参阅 [Markdown 附件](./custom-fields.md#markdown-attachments)。

### `copyAttachments` {#copyattachments}

- **类型：** `boolean`
- **默认值：** `true`

将附件复制到报告目录，便于部署时保留相对链接。若 Playwright 已将附件写到同一目录，则无需复制。关闭后请确保原文件仍可访问。

```js
copyAttachments: false
```

### `attachmentPath` {#attachmentpath}

- **类型：** `(currentPath: string, extras: any) => string`
- **默认值：** `null`

改写报告中访问附件的路径。`extras` 提供 `name`、`cwd` 和 `outputDir`。返回 URL 不会上传文件。下例假设输入为相对路径，且服务器保留相同的目录结构。

```js
attachmentPath: (currentPath) => new URL(currentPath, 'https://example.com/reports/').href
```

### `traceViewerUrl` {#traceviewerurl}

- **类型：** `string`
- **默认值：** `"https://trace.playwright.dev/?trace={traceUrl}"`

打开 Trace 的查看器地址模板。请保留 `{traceUrl}` 占位符，报告会将其替换为跟踪文件地址。参阅[自定义查看器和 HTTPS 配置](./trace.md)。

## 时间与耗时 {#time}

### `timezoneOffset` {#timezoneoffset}

- **类型：** `number`
- **默认值：** `0`

按分钟调整用于格式化报告日期的时间戳。`0` 表示不调整，原始时间戳保持不变。

```js
timezoneOffset: 60
```

### `locale` {#locale}

- **类型：** `string`
- **默认值：** `null`

指定报告日期的格式化语言区域，例如 `en-US` 或 `zh-CN`。此选项不会翻译测试标题。

```js
locale: 'zh-CN'
```

### `durationStrategy` {#durationstrategy}

- **类型：** `'normal' | 'exclude-idle'`
- **默认值：** `null`

控制[合并报告](./merge.md#merge-api)的耗时计算。默认从最早开始时间算到最晚结束时间。`exclude-idle` 会扣除没有任何任务运行的空闲区间，重叠区间只计算一次。

```js
durationStrategy: 'exclude-idle'
```

## 报告定制 {#customization}

### `groupOptions` {#groupoptions}

- **类型：** `{ group?: boolean; shard?: boolean; project?: boolean; file?: boolean; describe?: boolean; step?: boolean; merge?: boolean }`
- **默认值：** `null`

设置报告表格的初始分组。`group` 控制是否分组，`shard`、`project`、`file`、`describe` 和 `step` 控制各层级是否显示。隐藏父级时，`merge` 可合并同名分组。浏览器保存的设置可能覆盖初始值。参阅[步骤副标题](./metadata.md#step-metadata)。

```js
groupOptions: {
    group: true,
    file: false,
    step: true
}
```

### `columns` {#columns}

- **类型：** `(defaultColumns: any[]) => void`
- **默认值：** `null`

直接修改传入的列数组，添加列、调整顺序或设置显示属性。列 ID 需要与行数据中的字段名一致。参阅[自定义列](./custom-fields.md#custom-columns)、[列格式化](./custom-fields.md#column-formatters)和[可搜索字段](./custom-fields.md#searchable-fields)。

### `customFieldsInComments` {#customfieldsincomments}

- **类型：** `boolean`
- **默认值：** `true`

从[源码注释](./custom-fields.md#fields-from-comments)读取 `@owner` 等自定义字段。动态生成的测试可改用 [setMetadata](./custom-fields.md#dynamic-fields)。

```js
customFieldsInComments: false
```

### `tags` {#tags}

- **类型：** `Record<string, any>`
- **默认值：** `null`

按标签名称或正则表达式字符串设置样式。`@smoke` 对应的键是 `smoke`。参阅[标签样式和独立标签列](./tags.md)。

### `mermaid` {#mermaid}

- **类型：** `{ scriptSrc?: string; config?: any }`
- **默认值：** `null`

在 Markdown 中启用图表。`scriptSrc` 指定 Mermaid 浏览器脚本地址，省略时报告器会尝试复制本地安装的 Mermaid 脚本。`config` 用于传入 Mermaid 设置。参阅[图表配置](./custom-fields.md#mermaid-diagrams)和 [Markdown 附件](./custom-fields.md#markdown-attachments)。

## 数据采集 {#collection}

### `coverage` {#coverage}

- **类型：** `CoverageReportOptions`
- **默认值：** `null`

配置通过 `addCoverageReport` 汇总的全局覆盖率报告。覆盖率功能需要 Node.js 22.18.0 或更高版本。参阅[全局覆盖率示例](./coverage.md#global-coverage)、[覆盖率配置](./coverage.md#coverage-options)和[合并原始数据](./merge.md#merge-coverage)。

### `state` {#state}

- **类型：** `{ data?: any; server?: { host?: string; port?: number }; onReceive?: (...args: any[]) => any; onClose?: (data: any, config: any) => void }`
- **默认值：** `null`

通过本地 WebSocket 服务在 Worker 间共享数据。`data` 设置初始值，`server` 接收 `host` 和 `port`，`onReceive` 处理 Worker 请求，`onClose` 接收最终状态和 Playwright 配置。参阅[全局状态](./state.md)和[进程间通信](./state.md#worker-messages)。

### `trend` {#trend}

- **类型：** `string | (() => Promise<string | any>)`
- **默认值：** `null`

通过 JSON 文件路径或异步回调加载趋势图所需的历史结果。请在会被清理的输出目录之外保留备份。参阅[历史数据字段与回调示例](./trend.md)。

```js
trend: './history/previous.json'
```

## Hooks {#hooks}

### `visitor` {#visitor}

- **类型：** `(data: any, metadata: any) => void`
- **默认值：** `null`

逐行定制报告数据。[visitor 说明与示例](./hooks.md#visitor)

### `onData` {#ondata}

- **类型：** `(reportData: any, rawData: any) => Promise<void>`
- **默认值：** `undefined`

在写入文件前修改汇总后的报告数据。[onData 说明与示例](./hooks.md#ondata)

### `onEnd` {#onend}

- **类型：** `(reportData: any, helper: Helper) => Promise<void>`
- **默认值：** `null`

报告生成后处理测试结果。[onEnd 说明与示例](./hooks.md#onend)

### `onExit` {#onexit}

- **类型：** `(options: MonocartReporterOptions) => Promise<void> | void`
- **默认值：** `undefined`

在 Playwright 退出前执行收尾任务。[onExit 说明与示例](./hooks.md#onexit)
