# Code coverage

Monocart Reporter uses [Monocart Coverage Reports (MCR)](https://cenfun.github.io/monocart-coverage-reports/) to generate coverage reports. Configure the output in Playwright, then collect and submit coverage from your tests. The `coverage` option alone does not start collection.

> Coverage and raw coverage merging require **Node.js 22.18.0+** (MCR 3.x). TypeScript users need **TypeScript 5.3+** for coverage declarations.

## Configure global coverage {#global-coverage}

Add [coverage](./options.md#coverage) to your existing reporter options. This configuration generates an interactive V8 report.

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            outputFile: './monocart-report/index.html',
            coverage: {
                reports: ['v8']
            }
        }]
    ]
};
```

### Collect browser coverage {#browser-coverage}

Use an automatic fixture to collect JavaScript and CSS coverage before each test navigates. Playwright’s native coverage API is Chromium-only. Other browsers still run the tests without collecting coverage.

```js
// fixtures.js
const { test: base, expect } = require('@playwright/test');
const { addCoverageReport } = require('monocart-reporter');

const test = base.extend({
    coverage: [async ({ page, browserName }, use, testInfo) => {
        if (browserName !== 'chromium') {
            return use();
        }

        await page.coverage.startJSCoverage({ resetOnNavigation: false });
        await page.coverage.startCSSCoverage({ resetOnNavigation: false });
        try {
            await use();
        } finally {
            const js = await page.coverage.stopJSCoverage();
            const css = await page.coverage.stopCSSCoverage();
            await addCoverageReport([...js, ...css], testInfo);
        }
    }, { auto: true }]
});

module.exports = { test, expect };
```

In specs next to `fixtures.js`, replace the import from `@playwright/test` with the following line. Run `npx playwright test` as usual. After the run, open the coverage report from the test report.

```js
const { test, expect } = require('./fixtures');
```

![V8 coverage report](../v8.gif)

## Coverage APIs {#coverage-apis}

- `await addCoverageReport(data, testInfo)` adds data to the global report.
- `await attachCoverageReport(data, testInfo, options)` attaches a separate coverage report to one test.

Pass the [V8 coverage array](https://cenfun.github.io/monocart-coverage-reports/pages/v8.html) as `data` and the current Playwright [TestInfo](https://playwright.dev/docs/api/class-testinfo).

For browser coverage collection, automatic fixtures and CI shard merging, see [E2E code coverage with Playwright](https://cenfun.github.io/monocart-coverage-reports/pages/playwright.html).

### Server coverage {#server-coverage}

Browser coverage excludes server code. To collect it separately, see [Node.js coverage](https://cenfun.github.io/monocart-coverage-reports/pages/v8.html#nodejs).

For framework-specific setup, see [Next.js coverage](https://cenfun.github.io/monocart-coverage-reports/pages/nextjs.html) or [Nuxt coverage](https://cenfun.github.io/monocart-coverage-reports/pages/nuxt.html).

## Coverage options {#coverage-options}

For detailed configuration, see the [MCR documentation](https://cenfun.github.io/monocart-coverage-reports/):

- [Configuration options](https://cenfun.github.io/monocart-coverage-reports/pages/options.html) · [Report formats](https://cenfun.github.io/monocart-coverage-reports/pages/reports.html) · [File filtering](https://cenfun.github.io/monocart-coverage-reports/pages/filtering.html)
- [Coverage thresholds](https://cenfun.github.io/monocart-coverage-reports/pages/hooks.html#coverage-thresholds) · [Playwright integration](https://cenfun.github.io/monocart-coverage-reports/pages/playwright.html#monocart-reporter) · [Merge shard coverage](./merge.md#merge-coverage)
