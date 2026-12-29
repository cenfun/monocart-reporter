# Hooks {#hooks}

## 生命周期 {#lifecycle}

在[报告配置项](./options.md#hooks)中设置钩子。报告器会等待每个回调执行完毕，再进入下一步。

```mermaid
flowchart TD
    accTitle: 报告钩子生命周期
    accDescr: visitor 逐行处理数据，onData 修改汇总数据，写入报告后执行 onEnd，所有报告器完成后执行 onExit。
    visitor["visitor（逐行处理）"]
    onData["onData（整份报告）"]
    onEnd["onEnd（报告已生成）"]
    onExit["onExit（仅 Playwright）"]
    visitor -->|"汇总报告数据"| onData
    onData -->|"写入报告文件"| onEnd
    onEnd -->|"所有报告器完成"| onExit
```

查看说明与示例：[visitor](#visitor) · [onData](#ondata) · [onEnd](#onend) · [onExit](#onexit)

## `visitor` {#visitor}

使用这个行级钩子填充[自定义字段](./custom-fields.md)或对[敏感数据脱敏](#redaction)。

`visitor` 会逐行处理套件、用例和步骤，接收两个参数：
- `data`：报告行，可修改字段或添加新字段。
- `metadata`：Playwright 的原始 Suite、TestCase 或 TestStep。

### 从标题收集字段
例如，从标题中提取 Jira 编号：
```js
const { test } = require('@playwright/test');

test('[MCR-123] collect data from the title', () => {

});
```
可以使用正则表达式：
```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            visitor: (data, metadata) => {
                // [MCR-123] collect data from the title
                const matchResult = metadata.title.match(/\[(.+)\]/);
                if (matchResult && matchResult[1]) {
                    data.jira = matchResult[1];
                }
            }
        }]
    ]
};
```
多次匹配示例： [collect-data](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/collect-data)

### 从注解收集字段
通过 `test.info().annotations` 写入自定义注解，比解析标题更直接：
```js
const { test } = require('@playwright/test');

test('collect data from the annotations', () => {
    test.info().annotations.push({
        type: "jira",
        description: "MCR-123"
    })
});
```
```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            visitor: (data, metadata) => {
                // collect data from the annotations
                if (metadata.annotations) {
                    const jiraItem = metadata.annotations.find((item) => item.type === 'jira');
                    if (jiraItem && jiraItem.description) {
                        data.jira = jiraItem.description;
                    }
                }
            }
        }]
    ]
};
```

### 敏感数据脱敏 {#redaction}

> 密码和令牌可能出现在步骤参数、副标题、标题、日志和错误中。请在生成 HTML 和 JSON 前脱敏。下面通过 visitor 递归处理嵌套参数：
单独检查截图、Trace、HAR 和其他附件，访问器无法对它们脱敏。

```js
// playwright.config.js
const redact = (value, secret) => {
    if (typeof value === 'string') {
        return value.replaceAll(secret, '***');
    }
    if (Array.isArray(value)) {
        return value.map((item) => redact(item, secret));
    }
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [
            key.replaceAll(secret, '***'), redact(item, secret)
        ]));
    }
    return value;
};

module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: 'My Test Report',
            outputFile: './monocart-report/index.html',
            visitor: (data) => {
                const mySecrets = [process.env.PASSWORD, process.env.TOKEN].filter(Boolean);
                mySecrets.forEach((secret) => {
                    data.title = redact(data.title, secret);
                    if (typeof data.subtitle === 'string') {
                        data.subtitle = redact(data.subtitle, secret);
                    }
                    if (data.params) {
                        data.params = redact(data.params, secret);
                    }
                    if (data.logs) {
                        data.logs = redact(data.logs, secret);
                    }
                    if (data.errors) {
                        data.errors = redact(data.errors, secret);
                    }
                });
            }
        }]
    ]
};
```
参考示例：[remove-secrets](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/remove-secrets)

## `onData` {#ondata}

使用 `onData(reportData, rawData)` 修改要写入报告的内容。

- `reportData` 是汇总后的报告数据。直接修改它即可，例如下方示例修改了报告名称。
- `rawData` 在测试运行时是 Playwright 的根 `Suite`，在[合并报告](./merge.md#merge-api)时是各份输入报告的数据数组。


```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            onData: (reportData) => {
                // console.log('onData', reportData);
                reportData.name = 'My New Report Name';
            }
        }]
    ]
};
```

## `onEnd` {#onend}

报告生成后，可使用 `onEnd(reportData, helper)` 查询测试结果。此时修改数据不会更新已生成的文件。

发送邮件、推送 Slack 通知或将测试结果发布到 Jira 的示例，请参阅[集成](./integrations.md)。

### 参数 {#parameters}

- `reportData`：报告数据。
    - `name`：报告名称。
    - `date`、`dateH`：开始时间（毫秒时间戳和可读文本）。
    - `duration`、`durationH`：耗时和可读文本。
    - `summary`：用例、套件、步骤等汇总。
    - `rows`、`columns`：树形行列数据，参阅 [TurboGrid 数据结构](https://cenfun.github.io/turbogrid/#/api-doc?position=data)。
    - `tags`、`metadata`、`system`：标签、元数据和系统信息。
    - `trends`：历史趋势。
    - `caseTypes`、`suiteTypes`：用例与套件类型。
    - `cwd`、`outputDir`、`outputFile`：工作目录与输出位置。
    - `htmlPath`、`jsonPath`、`summaryTable`：报告路径和汇总表。
- `helper`：辅助方法。
    - `helper.find(callback)`：查找首条匹配记录。
    - `helper.filter(callback)`：筛选匹配记录。
    - `helper.forEach(callback)`：遍历所有行，返回 `break` 可中止。
    - `helper.sendEmail(emailOptions)`：发送邮件。

### 用法示例 {#usage}

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            // async hook after report data generated
            onEnd: async (reportData, helper) => {
                // console.log(reportData.summary);

                // find a test by title
                const myCase = helper.find((item, parent) => item.type === 'case' && item.title.includes('inline tag'));
                console.log(myCase && myCase.title);

                // find a suite by title
                const mySuite = helper.find((item, parent) => item.type === 'suite' && item.title.includes('new syntax'));
                console.log(mySuite && mySuite.title);

                // filter failed cases
                const failedCases = helper.filter((item, parent) => item.type === 'case' && item.caseType === 'failed');
                console.log(failedCases.map((it) => it.title));

                // Iterate all items
                helper.forEach((item, parent) => {
                    // do something
                });

            }
        }]
    ]
};
```

## `onExit` {#onexit}

如果任务需要等待所有 Playwright 报告器完成，请使用 `onExit(options)`。与 [onEnd](#onend) 不同，它接收解析后的 `MonocartReporterOptions`，而不是报告数据或辅助方法。此钩子由 Playwright 在测试运行器退出前调用，直接调用 [merge](./merge.md#merge-api) 不会触发它。

报告器会等待回调返回的 Promise 完成。下例读取磁盘上的 HTML 文件信息，输出报告路径和文件大小。如果回调抛出异常，Monocart 会记录错误。

```js
// playwright.config.js
const { stat } = require('node:fs/promises');

module.exports = {
    reporter: [
        ['monocart-reporter', {
            outputFile: './monocart-report/index.html',
            onExit: async ({ outputFile }) => {
                const { size } = await stat(outputFile);
                console.log('HTML report:', outputFile, size, 'bytes');
            }
        }]
    ]
};
```

如果启用 [zip.clean](./options.md#zip) 在压缩后删除了 HTML，请改为检查 ZIP 文件路径。
