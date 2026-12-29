# Monocart Reporter

[![npm](https://img.shields.io/npm/v/monocart-reporter)](https://www.npmjs.com/package/monocart-reporter)
[![Downloads](https://devimg.vercel.app/npm/downloads/monocart-reporter?label={total}%20downloads/month)](https://www.npmjs.com/package/monocart-reporter)
![Dependencies](https://img.shields.io/librariesio/github/cenfun/monocart-reporter)
[![License](https://img.shields.io/github/license/cenfun/monocart-reporter)](./LICENSE)
![Build](https://img.shields.io/github/actions/workflow/status/cenfun/monocart-reporter/static.yml)

> **Interactive HTML reports for [Playwright Test](https://playwright.dev/docs/test-reporters)**
>
> Find the first failing step, compare retries and inspect traces in a searchable test tree. Add custom columns, code coverage and network reports.

[Documentation](https://cenfun.github.io/monocart-reporter/) · [中文文档](https://cenfun.github.io/monocart-reporter/zh/) · [Live demo](https://cenfun.github.io/monocart-reporter/report/) · [Examples](https://cenfun.github.io/monocart-reporter/pages/examples.html) · [AI agent skills](https://cenfun.github.io/monocart-reporter/pages/ai-agent-skills.html)

[![Explore a Monocart report](./docs/report.gif)](https://cenfun.github.io/monocart-reporter/report/)

## Quick start

Install in an existing Playwright Test project:

```sh
npm i -D monocart-reporter
```

Add Monocart to your [Playwright configuration](https://cenfun.github.io/monocart-reporter/pages/get-started.html#playwright-config) alongside the console reporter:

```js
// playwright.config.js
module.exports = {
    reporter: [['list'], ['monocart-reporter']]
};
```

```sh
npx playwright test
npx monocart show-report monocart-report/index.html
```

Monocart cleans `./monocart-report/` by default. Keep it dedicated to report output and review attachments before sharing.

## Documentation

- [Explore a report](https://cenfun.github.io/monocart-reporter/pages/overview.html) and [customize the grid](https://cenfun.github.io/monocart-reporter/pages/custom-fields.html).
- Add [V8 coverage](https://cenfun.github.io/monocart-reporter/pages/coverage.html) (Node.js 22.18+ required) or [network reports](https://cenfun.github.io/monocart-reporter/pages/network.html).
- [Merge shard reports](https://cenfun.github.io/monocart-reporter/pages/merge.html) and [send notifications](https://cenfun.github.io/monocart-reporter/pages/integrations.html).
- [Reporter options](https://cenfun.github.io/monocart-reporter/pages/options.html) · [Hooks](https://cenfun.github.io/monocart-reporter/pages/hooks.html) · [Type declarations](https://cenfun.github.io/monocart-reporter/pages/types.html)

[Troubleshooting](https://cenfun.github.io/monocart-reporter/pages/troubleshooting.html) · [Contributing](https://cenfun.github.io/monocart-reporter/pages/contributing.html) · [MIT License](./LICENSE)
