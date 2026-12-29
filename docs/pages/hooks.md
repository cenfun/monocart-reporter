# Hooks {#hooks}

## Lifecycle {#lifecycle}

Configure these hooks in the [reporter options](./options.md#hooks). The reporter waits for each callback to finish before continuing.

```mermaid
flowchart TD
    accTitle: Reporter hook lifecycle
    accDescr: visitor processes each row, onData updates the assembled report, onEnd runs after output is written, and onExit runs after all reporters finish.
    visitor["visitor (per row)"]
    onData["onData (whole report)"]
    onEnd["onEnd (report generated)"]
    onExit["onExit (Playwright only)"]
    visitor -->|"Assemble report data"| onData
    onData -->|"Write report files"| onEnd
    onEnd -->|"All reporters finish"| onExit
```

Details and examples: [visitor](#visitor) · [onData](#ondata) · [onEnd](#onend) · [onExit](#onexit)

## `visitor` {#visitor}

Use this row-level hook to populate [custom fields](./custom-fields.md) or [redact sensitive data](#redaction).

The `visitor` function will be executed for each row item (suite, case and step). Arguments:
- `data` data item (suite/case/step) for reporter, you can rewrite some of its properties or add more
- `metadata` original data object from Playwright test, could be one of [Suite](https://playwright.dev/docs/api/class-suite), [TestCase](https://playwright.dev/docs/api/class-testcase) or [TestStep](https://playwright.dev/docs/api/class-teststep)

### Collect Data from the Title
For example, we want to parse out the jira key from the title:
```js
const { test } = require('@playwright/test');

test('[MCR-123] collect data from the title', () => {

});
```
You can simply use regular expressions to parse and get jira key:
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
Multiple matches: [collect-data](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/collect-data)

### Collect Data from the Annotations
It should be easier than getting from title. see [custom annotations](https://playwright.dev/docs/test-annotations#custom-annotations) via `test.info().annotations`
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

### Sensitive data redaction {#redaction}

> The report may be hosted outside of the organization’s internal boundaries. Secrets such as passwords and tokens can appear in step `params` and `subtitle` as well as in titles, logs and errors. Redact them before generating HTML/JSON. This example handles nested parameter values in a `visitor` function:
Inspect screenshots, traces, HAR files and other attachments separately. A row visitor cannot sanitize them.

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
Example: [remove-secrets](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/remove-secrets)

## `onData` {#ondata}

Use `onData(reportData, rawData)` to change what appears in the saved report.

- `reportData` is the assembled report. Modify it in place, as in the title example below.
- `rawData` is the root Playwright `Suite` during a test run, or an array of input report data when [merging reports](./merge.md#merge-api).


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

Use `onEnd(reportData, helper)` to inspect results after the report is generated. Changes here do not update files already written.

See [Integrations](./integrations.md) for examples of sending email, posting to Slack and publishing test results to Jira.

### Parameters {#parameters}

- `reportData` all report data, properties:
    - `name` (String) report name
    - `date` (Number) start date in milliseconds
    - `dateH` (String) human-readable date
    - `duration` (Number) test duration in milliseconds
    - `durationH` (String) human-readable duration
    - `summary` (Object) test summary, includes `tests`, `suites`, `steps`, etc.
    - `rows` and `columns` (Array) all rows and columns data, both represented as trees. See [TurboGrid data structure](https://cenfun.github.io/turbogrid/#/api-doc?position=data)
    - `tags` (Object) tag collection
    - `metadata` (Object) metadata collection
    - `system` (Object) system information
    - `trends` (Array) historical trend data
    - `caseTypes` and `suiteTypes` (Array)
    - `cwd`, `outputDir` and `outputFile` (String)
    - `htmlPath`, `jsonPath` and `summaryTable` (String)
    - ...
- `helper` APIs:
    - `helper.find(callback)` Find item like array `find` function.
    - `helper.filter(callback)` Filter list like array `filter` function.
    - `helper.forEach(callback)` Iterate all rows of data (suites/cases/steps), return `break` will break the iteration.
    - `helper.sendEmail(emailOptions)`

### Usage {#usage}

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

Use `onExit(options)` when a task must wait for all Playwright reporters to finish. Unlike [onEnd](#onend), it receives the resolved `MonocartReporterOptions`, not report data or a helper. Playwright calls it before the test runner exits; calling [merge](./merge.md#merge-api) directly does not trigger it.

The reporter awaits the returned promise. This example prints the final HTML path and file size after checking the file on disk. If the callback throws, Monocart logs the error.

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

If [zip.clean](./options.md#zip) removes the HTML after archiving, check the ZIP path instead.
