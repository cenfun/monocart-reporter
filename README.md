# Monocart Reporter

[![](https://img.shields.io/npm/v/monocart-reporter)](https://www.npmjs.com/package/monocart-reporter)
[![](https://devimg.vercel.app/npm/downloads/monocart-reporter?label={total}%20downloads/month)](https://www.npmjs.com/package/monocart-reporter)
![](https://img.shields.io/librariesio/github/cenfun/monocart-reporter)
![](https://img.shields.io/github/license/cenfun/monocart-reporter)
![](https://img.shields.io/github/actions/workflow/status/cenfun/monocart-reporter/static.yml)

Interactive HTML reports for [Playwright Test](https://playwright.dev/docs/test-reporters). Explore suites, cases and steps in a searchable tree, compare worker timelines, and add custom columns, coverage and network reports.

**[Documentation](https://cenfun.github.io/monocart-reporter/) · [中文文档](https://cenfun.github.io/monocart-reporter/zh/) · [Live demo](https://cenfun.github.io/monocart-reporter/report/)**

[![Explore a Monocart report](./docs/report.gif)](https://cenfun.github.io/monocart-reporter/report/)

## Quick start

In a Playwright Test project:

```sh
npm i -D monocart-reporter
```

Add the reporter to your existing configuration:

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

```sh
npx playwright test
npx monocart show-report monocart-report/index.html
```

Use a dedicated output directory: it is cleaned by default. Keep attachments alongside the HTML when sharing reports. Review logs, traces, screenshots and HAR files for sensitive data before publishing.

Coverage features, including raw coverage merging, require Node.js >=22.18.0. Strict engine checks may also affect installation. See the [coverage requirements](https://cenfun.github.io/monocart-reporter/pages/coverage.html).

## Documentation

- **Getting started**: [Quick start](https://cenfun.github.io/monocart-reporter/pages/get-started.html) · [Report overview](https://cenfun.github.io/monocart-reporter/pages/overview.html) · [Examples](https://cenfun.github.io/monocart-reporter/pages/examples.html) · [AI agent skills](https://cenfun.github.io/monocart-reporter/pages/ai-agent-skills.html)
- **Features**: [Custom fields](https://cenfun.github.io/monocart-reporter/pages/custom-fields.html) · [Metadata](https://cenfun.github.io/monocart-reporter/pages/metadata.html) · [Tags](https://cenfun.github.io/monocart-reporter/pages/tags.html) · [Trend chart](https://cenfun.github.io/monocart-reporter/pages/trend.html) · [Trace viewer](https://cenfun.github.io/monocart-reporter/pages/trace.html)
- **Advanced**: [Code coverage](https://cenfun.github.io/monocart-reporter/pages/coverage.html) · [Network reports](https://cenfun.github.io/monocart-reporter/pages/network.html) · [Lighthouse audits](https://cenfun.github.io/monocart-reporter/pages/lighthouse.html) · [Global state](https://cenfun.github.io/monocart-reporter/pages/state.html) · [Merge reports](https://cenfun.github.io/monocart-reporter/pages/merge.html) · [Integrations](https://cenfun.github.io/monocart-reporter/pages/integrations.html)
- **Reference**: [Reporter options](https://cenfun.github.io/monocart-reporter/pages/options.html) · [Hooks](https://cenfun.github.io/monocart-reporter/pages/hooks.html) · [Type declarations](https://cenfun.github.io/monocart-reporter/pages/types.html)
- **Support**: [Troubleshooting](https://cenfun.github.io/monocart-reporter/pages/troubleshooting.html) · [Contributing](https://cenfun.github.io/monocart-reporter/pages/contributing.html)

## AI Agent Skills

The reusable [Monocart Reporter skill](skills/monocart-reporter/SKILL.md) helps AI coding agents configure Playwright reports, customize columns and metadata, collect coverage, merge shard reports, integrate notifications and external tools, and troubleshoot attachments and global state. It targets reporter 2.x and loads task-specific references on demand.

The npm package includes `skills/monocart-reporter/`. Copy this **entire directory**, including `references/`, into your agent's supported skills location, or ask the agent to read `SKILL.md` directly. Installing the package does not automatically register the skill or modify agent settings. Instructions are in English; requests and responses can use any language.

Locate the installed skill from your project root:

```sh
node -p "require.resolve('monocart-reporter/skills/monocart-reporter/SKILL.md')"
```

## Contributing

Read [AGENTS.md](./AGENTS.md) and the [contribution guide](https://cenfun.github.io/monocart-reporter/pages/contributing.html) before working in this checkout.

```sh
npm install
npm run docs:dev      # VitePress dev server
npm run docs          # Check both locales and build .temp/site/
npm run docs:preview  # Preview the production build
```

## License

[MIT](./LICENSE)
