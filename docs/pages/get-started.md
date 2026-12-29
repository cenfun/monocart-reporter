# Get started

## Install {#install}

In an existing Playwright Test project, install the reporter. Use Node.js 22.18+ for coverage.

```sh
npm i -D monocart-reporter
```

## Playwright config {#playwright-config}

Add Monocart to the [reporter list](https://playwright.dev/docs/test-reporters) in your existing Playwright configuration. Keep `list` for console output.

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['list'],
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html'
        }]
    ]
};
```

This example uses CommonJS. For ESM, replace `module.exports =` with `export default`. Choose a dedicated output directory: [clean](./options.md#clean) is enabled by default.

## Run tests {#run-tests}

```sh
npx playwright test
```

## View the report {#view-report}

```sh
npx monocart show-report monocart-report/index.html
```

Open the printed URL to [explore the report](./overview.md).

![CLI](../cli.png)
