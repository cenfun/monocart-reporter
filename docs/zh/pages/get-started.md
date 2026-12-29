# 快速开始

## 安装 {#install}

在已有的 Playwright Test 项目中安装开发依赖。覆盖率功能需要 Node.js 22.18 或以上版本。

```sh
npm i -D monocart-reporter
```

## Playwright 配置 {#playwright-config}

在现有 Playwright 配置的[报告器列表](https://playwright.dev/docs/test-reporters)中添加 Monocart，保留 `list` 以便在控制台查看结果。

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

示例使用 CommonJS。使用 ESM 时，将 `module.exports =` 替换为 `export default`。请使用独立输出目录，默认会启用 [clean](./options.md#clean)。

## 运行测试 {#run-tests}

```sh
npx playwright test
```

## 查看报告 {#view-report}

```sh
npx monocart show-report monocart-report/index.html
```

打开服务输出的网址，查看[报告](./overview.md)。

![CLI](../../cli.png)
