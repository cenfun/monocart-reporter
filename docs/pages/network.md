# Network reports

Attach a network report with API `attachNetworkReport(har, testInfo, options)`. Arguments:
- `har` HAR path (String) or HAR file buffer (Buffer). see [HAR 1.2 Spec](http://www.softwareishard.com/blog/har-12-spec/)
- `testInfo` see [TestInfo](https://playwright.dev/docs/api/class-testinfo)
- `options` (optional): `title` sets the report title. Other options include `outputDir`, `outputName`, and `inline` (default false).
- The returned report object and saved network summary expose the report title as `title`.

 Generate HAR with `recordHar` option in browser.newContext() (see example: [report-network.spec.js](https://github.com/cenfun/monocart-reporter/blob/main/tests/report-network/report-network.spec.js) preview [report](https://cenfun.github.io/monocart-reporter/report/#/report))

Use a separate path for each attempt. Close the context before reading the HAR, and review headers and bodies before sharing.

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
Generate HAR with [playwright-har](https://github.com/janzaremski/playwright-har)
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
Preview [Network HTML Report](https://cenfun.github.io/monocart-reporter/report/#/report)
