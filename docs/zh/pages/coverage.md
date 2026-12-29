# 代码覆盖率

Monocart Reporter 使用 [Monocart Coverage Reports（MCR）](https://cenfun.github.io/monocart-coverage-reports/zh/) 生成覆盖率报告。先在 Playwright 中配置输出，再从测试中采集并提交数据。仅设置 `coverage` 不会自动开始采集。

> 覆盖率采集和原始数据合并依赖 MCR 3.x，需要 **Node.js 22.18.0+**。使用覆盖率类型声明时需要 **TypeScript 5.3+**。

## 配置全局覆盖率 {#global-coverage}

在已有的报告器配置中添加 [coverage](./options.md#coverage)。下面的配置生成交互式 V8 报告。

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

### 采集浏览器覆盖率 {#browser-coverage}

使用自动 fixture，在每个测试打开页面前开始采集 JavaScript 和 CSS 覆盖率。Playwright 原生覆盖率 API 仅支持 Chromium，其他浏览器仍会执行测试，但不采集覆盖率。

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

在与 `fixtures.js` 同目录的测试文件中，用下面这行代码替换从 `@playwright/test` 导入的语句。照常运行 `npx playwright test`，结束后即可从测试报告中打开汇总的覆盖率报告。

```js
const { test, expect } = require('./fixtures');
```

![V8 覆盖率报告](../../v8.gif)

## 覆盖率 API {#coverage-apis}

- `await addCoverageReport(data, testInfo)` 将当前测试的数据加入全局报告。
- `await attachCoverageReport(data, testInfo, options)` 为单个测试附加独立的覆盖率报告。

调用这两个 API 时，将 [V8 覆盖率数组](https://cenfun.github.io/monocart-coverage-reports/zh/pages/v8.html)作为 `data` 传入，`testInfo` 使用当前测试的 [TestInfo](https://playwright.dev/docs/api/class-testinfo)。

关于浏览器覆盖率采集、自动 fixture 和 CI 分片合并，请参阅 [Playwright 端到端测试的代码覆盖率报告](https://cenfun.github.io/monocart-coverage-reports/zh/pages/playwright.html)。

### 服务端覆盖率 {#server-coverage}

浏览器覆盖率不包含服务端代码。如需单独采集，请参阅 [Node.js 覆盖率采集](https://cenfun.github.io/monocart-coverage-reports/zh/pages/v8.html#nodejs)。

使用全栈框架时，请参阅 [Next.js 覆盖率](https://cenfun.github.io/monocart-coverage-reports/zh/pages/nextjs.html)或 [Nuxt 覆盖率](https://cenfun.github.io/monocart-coverage-reports/zh/pages/nuxt.html)。

## 覆盖率配置 {#coverage-options}

详细配置请查阅 [MCR 中文文档](https://cenfun.github.io/monocart-coverage-reports/zh/)：

- [配置项](https://cenfun.github.io/monocart-coverage-reports/zh/pages/options.html) · [报告格式](https://cenfun.github.io/monocart-coverage-reports/zh/pages/reports.html) · [文件过滤](https://cenfun.github.io/monocart-coverage-reports/zh/pages/filtering.html)
- [覆盖率阈值](https://cenfun.github.io/monocart-coverage-reports/zh/pages/hooks.html#coverage-thresholds) · [Playwright 集成](https://cenfun.github.io/monocart-coverage-reports/zh/pages/playwright.html#monocart-reporter) · [合并分片覆盖率](./merge.md#merge-coverage)
