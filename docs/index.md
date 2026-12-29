---
layout: home
pageClass: reporter-home
hero:
  name: Monocart Reporter
  text: Playwright test reports
  tagline: Explore failures, customize the results grid and share interactive HTML reports.
  actions:
    - theme: brand
      text: Get started
      link: /pages/get-started
    - theme: alt
      text: Live demo
      link: https://cenfun.github.io/monocart-reporter/report/
    - theme: alt
      text: Reporter options
      link: /pages/options
features:
  - title: Inspect failures
    details: Follow a case from its suite to the failing step, trace and attachments.
    link: /pages/overview
  - title: Customize the grid
    details: Show owners, issue keys and your own searchable fields.
    link: /pages/custom-fields
  - title: Compare test runs
    details: Track changes in duration and results across builds.
    link: /pages/trend
  - title: Measure coverage
    details: Collect and merge V8 coverage across tests.
    link: /pages/coverage
  - title: Inspect requests
    details: Attach a network report from a HAR recording.
    link: /pages/network
  - title: Merge reports
    details: Combine results and attachments from parallel CI jobs.
    link: /pages/merge
---

## Explore the report

[![Interactive report preview](./report.gif)](https://cenfun.github.io/monocart-reporter/report/)

## Install in a Playwright project

```sh
npm i -D monocart-reporter
```

[Configure Playwright →](./pages/get-started.md)
