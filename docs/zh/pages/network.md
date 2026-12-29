# 网络报告

使用 `attachNetworkReport(har, testInfo, options)` 添加网络报告。
- `har`：HAR 文件路径或 Buffer。
- `testInfo`：当前测试的 TestInfo。
- `options`：可选。用 `title` 设置标题，另可指定 `outputDir`、`outputName` 和 `inline`（默认 false）。
- 返回对象和保存的网络摘要均使用 `title` 字段。

## 用 browser.newContext 的 recordHar 生成 HAR

用 testInfo.outputPath 为每次运行分配独立文件。关闭上下文后再读取 HAR。上传前检查请求头和请求体。

```js
const { test } = require('@playwright/test');
const { attachNetworkReport } = require('monocart-reporter');

test('record requests', async ({ browser }, testInfo) => {
    const har = testInfo.outputPath('requests.har');
    const context = await browser.newContext({
        recordHar: { path: har }
    });
    try {
        const page = await context.newPage();
        await page.goto('https://example.com');
    } finally {
        await context.close();
    }
    await attachNetworkReport(har, testInfo, { title: 'Requests' });
});
```
## 用 playwright-har 生成 HAR
```js
import { test } from '@playwright/test';
import { attachNetworkReport } from 'monocart-reporter';
import { PlaywrightHar } from 'playwright-har';

test('record requests', async ({ page }, testInfo) => {
    const har = testInfo.outputPath('requests.har');
    const recorder = new PlaywrightHar(page);
    await recorder.start();
    await page.goto('https://example.com');
    await recorder.stop(har);
    await attachNetworkReport(har, testInfo);
});
```
[在线预览](https://cenfun.github.io/monocart-reporter/report/#/report)
