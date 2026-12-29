# Merge reports

Combine reports from multiple Playwright shards with the [merge API](#merge-api) or the [CLI](#merge-cli). For a single report, skip merging and go directly to [deployment](#deployment).

## Prepare shard reports {#shards}

Run each command in a separate CI workspace to avoid overwriting another shard’s output:

```sh
npx playwright test --shard=1/3
npx playwright test --shard=2/3
npx playwright test --shard=3/3
```

### Save CI artifacts {#ci-artifacts}

In a GitHub Actions matrix, add this step after Playwright. Each job uploads its entire report under a unique name, even if tests fail. Preserve the test exit code.

```yaml
- name: Save Playwright report
  if: ${{ !cancelled() }}
  uses: actions/upload-artifact@v4
  with:
    name: monocart-report-${{ strategy.job-index }}
    path: monocart-report/
    if-no-files-found: error
```

Download each artifact into a separate directory. Verify that all three shards produced the expected JSON or ZIP files. Keep inputs outside the merge output directory because it is cleaned by default.

## Merge API {#merge-api}

> Note: One more suite level "shard" will be added, its title will be the machine hostname, and the summary will be restated. All attachments will be copied to the merged output directory.
```js
import { merge } from 'monocart-reporter';

// json file path
const reportDataList = [
    'path-to/shard1/index.json',
    'path-to/shard2/index.json',
    'path-to/shard3/index.json'

    // Or load zip file directly if the output files is zipped with option `zip` is true
    // 'path-to/shard1/index.zip',
    // 'path-to/shard2/index.zip',
    // 'path-to/shard3/index.zip'
];

await merge(reportDataList, {
    name: 'My Merged Report',
    outputFile: 'merged-report/index.html',
    onEnd: async (reportData, helper) => {
        // send email or third party integration
    }
});
```
See [ZIP options](./options.md#zip) for archive paths and cleanup.

## Merge CLI {#merge-cli}

```sh
# JSON inputs
npx monocart merge "path-to/shard*/index.json" -o merged-reports/index.html

# ZIP inputs with a configuration file
npx monocart merge "path-to/shard*/*.zip" -c mr.config.js
```

### Configuration files

The CLI looks for these files in order:
- mr.config.js
- mr.config.cjs
- mr.config.mjs
- mr.config.json
- mr.config.ts

### TypeScript configuration

- It requires node 18.19.0+
- Installing tsx: `npm i -D tsx`
- Using the `--import tsx` flag
- See the [TypeScript configuration example](https://github.com/cenfun/monocart-reporter/issues/145#issuecomment-2365460013)

## Merge coverage data {#merge-coverage}

> Note: The coverage reports will be merged automatically if we specify the `raw` report in coverage options:
```js
// global coverage options
coverage: {
    reports: [
        // for merging coverage reports
        'raw'
        // we can merge and zip the raw report files
        // ['raw', { merge: true, zip: true }]
    ]
}
```
see example [merge.js](https://github.com/cenfun/monocart-reporter-examples/blob/main/scripts/merge.js)

## Deploy the report {#deployment}

Publish the entire folder containing index.html. Verify relative attachment URLs over HTTPS. Restrict access and review logs, traces, HAR files and screenshots before uploading. [Redacting text](./hooks.md#redaction) does not sanitize attachments.
