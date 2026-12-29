# Metadata

The report displays global and project metadata as key/value pairs. Use [step metadata](#step-metadata) for subtitles and parameters, or [setMetadata](./custom-fields.md#dynamic-fields) for custom row fields.

## Global metadata

```js
// playwright.config.js
module.exports = {
    metadata: {
        product: 'Monocart',
        env: 'STG',
        type: 'Regression',
        executor: 'Mono',

        // test home page object model
        url: 'https://www.npmjs.org/package/monocart-reporter'
    },
     reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html'
        }]
    ]
};
```

## Project metadata

```js
// playwright.config.js
module.exports = {
    projects: [
        {
            name: 'Desktop Chromium',
            use: {
                browserName: 'chromium'
            },
            metadata: {
                projectData: 'project level metadata',
                owner: 'PO',
                link: 'https://github.com/cenfun/monocart-reporter'
            }
        }
    ]
}
```

## Collect metadata at runtime

### Global setup or teardown

Use [global setup or teardown](https://playwright.dev/docs/test-global-setup-teardown) to record environment details such as the browser version.

Set `globalSetup: require.resolve('./common/global-setup.js')` in `playwright.config.js`, then create the referenced file:

```js
// ./common/global-setup.js
const { chromium } = require('@playwright/test');
module.exports = async (config) => {
    const metadata = config.metadata;
    // collect data and save to global metadata
    const browser = await chromium.launch();
    const chromiumVersion = await browser.version();
    await browser.close();
    metadata.chromiumVersion = chromiumVersion;
};
```

### During a test

Playwright isolates [parallel tests](https://playwright.dev/docs/test-parallel). Enable [global state](./state.md) and use its `onClose` callback to copy shared data into `config.metadata`.

```js
const { test } = require('@playwright/test');
const { useState } = require('monocart-reporter');

test('record browser metadata', async ({ browserName }) => {
    const state = useState();
    await state.set(browserName, true);
});
```

## Step metadata {#step-metadata}

With Playwright 1.63+, steps can provide `subtitle` and `params`:
```js
await test.step('Select Customer Company', async () => {
    // ...
}, { subtitle: 'Acme', params: { companyName: 'Acme' } });
```
Monocart preserves both fields on step rows in the HTML report data and, when JSON output is enabled, in the report JSON. In the main grid, the subtitle appears after the step title and can be searched when the Step level is enabled under Grouping Options (the `Subtitle` switch appears under Searchable Fields). In case details, a subtitle already contained in a parameter value is hidden to avoid showing it twice. Parameters appear next to the step if they fit; otherwise, hover over the **more** icon or tap/click it to inspect all values. Long unbroken values in this popover can be scrolled horizontally.

> Step parameters can include secrets. Both the HTML and JSON outputs contain the original values unless you redact them in a [custom data visitor](./hooks.md#redaction).
