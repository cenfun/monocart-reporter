# Trend chart

Use [trend](./options.md#trend) to compare the current run with previous results.

## Read the previous report

Keep [JSON output](./options.md#json) enabled and point `trend` to the previous report. Back up the file outside the output directory: if a run stops after cleanup, the previous JSON may be lost.

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            // connect previous report data for trend chart
            trend: './monocart-report/index.json'
        }]
    ]
};
```

## Load history with a callback

First save the previous JSON report as `./history/previous.json`. In CI, use an async callback to load results from a previous job or server. Return these fields:

- `date`: previous run start time in milliseconds since the Unix epoch.
- `duration`: previous run duration in milliseconds.
- `summary`: previous run summary.
- `trends`: earlier history, excluding the previous run itself.

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            // connect previous report data for trend chart
            trend: async () => {
                const { readFile } = require('node:fs/promises');
                const json = await readFile('./history/previous.json', 'utf8');
                const previous = JSON.parse(json);
                const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
                previous.trends = (previous.trends || []).filter((item) => item.date > cutoff);
                return previous;
            }
        }]
    ]
};
```
