# 元数据

报告以键值对展示全局和项目元数据。要为步骤添加副标题和参数，请参阅[步骤元数据](#step-metadata)。要为报告行添加自定义字段，请使用 [setMetadata](./custom-fields.md#dynamic-fields)。

## 全局元数据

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

## 项目元数据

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

## 运行时收集元数据

### 全局初始化或清理

通过[全局初始化或清理](https://playwright.dev/docs/test-global-setup-teardown)记录浏览器版本等环境信息。

在 `playwright.config.js` 中设置 `globalSetup: require.resolve('./common/global-setup.js')`，然后创建对应文件：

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

### 测试执行期间

Playwright 并行测试的数据相互隔离。请先启用[全局状态](./state.md)，在 `onClose` 回调中将共享数据写入 `config.metadata`。

```js
const { test } = require('@playwright/test');
const { useState } = require('monocart-reporter');

test('record browser metadata', async ({ browserName }) => {
    const state = useState();
    await state.set(browserName, true);
});
```

## 步骤元数据 {#step-metadata}

Playwright 1.63 及以上版本支持为步骤设置副标题和参数：
```js
await test.step('Select Customer Company', async () => {
    // ...
}, { subtitle: 'Acme', params: { companyName: 'Acme' } });
```
HTML 和 JSON 均保留这两个字段。在分组选项中启用 Step 后，可在搜索字段中勾选 Subtitle。用例详情始终支持搜索副标题；如果参数已经包含副标题，则不重复显示。参数过长时，悬停或点击更多图标查看完整内容，长文本支持横向滚动。

> 参数可能包含凭据。请在生成报告前[脱敏](./hooks.md#redaction)。
