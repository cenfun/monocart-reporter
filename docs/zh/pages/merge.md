# 合并报告

使用 [merge API](#merge-api) 或[命令行](#merge-cli)合并多个 Playwright 分片的报告。如果只有一份报告，可以直接查看[部署说明](#deployment)。

## 准备分片报告 {#shards}

在独立的 CI 工作目录中分别执行以下命令，避免分片之间相互覆盖输出：

```sh
npx playwright test --shard=1/3
npx playwright test --shard=2/3
npx playwright test --shard=3/3
```

### 保存 CI 产物 {#ci-artifacts}

使用 GitHub Actions 矩阵时，在 Playwright 测试步骤后添加以下步骤。每个任务都以唯一名称上传完整报告，测试失败时也会保存产物。请保留测试退出码。

```yaml
- name: Save Playwright report
  if: ${{ !cancelled() }}
  uses: actions/upload-artifact@v4
  with:
    name: monocart-report-${{ strategy.job-index }}
    path: monocart-report/
    if-no-files-found: error
```

将每个产物下载到独立目录，确认三个分片的 JSON 或 ZIP 文件齐全。合并时默认清理输出目录，请将输入文件放在该目录之外。

## 使用 merge API {#merge-api}

> 合并后增加以机器名为标题的 shard 层级，重新计算汇总，并将附件复制到合并目录。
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
参阅 [ZIP 输出选项](./options.md#zip)。

## 命令行合并 {#merge-cli}

```sh
# JSON inputs
npx monocart merge "path-to/shard*/index.json" -o merged-reports/index.html

# ZIP inputs with a configuration file
npx monocart merge "path-to/shard*/*.zip" -c mr.config.js
```

### 配置文件

默认配置文件按以下顺序查找：
- mr.config.js
- mr.config.cjs
- mr.config.mjs
- mr.config.json
- mr.config.ts

### TypeScript 配置

- 该预加载方式要求 Node.js 18.19.0 或更高版本。
- 安装 tsx：`npm i -D tsx`。
- 使用 `--import tsx` 参数。
- 参阅 [TypeScript 配置示例](https://github.com/cenfun/monocart-reporter/issues/145#issuecomment-2365460013)

## 合并覆盖率数据 {#merge-coverage}

> 如需自动合并覆盖率，请在覆盖率配置中包含 `raw` 报告：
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
参考示例 [merge.js](https://github.com/cenfun/monocart-reporter-examples/blob/main/scripts/merge.js)

## 部署报告 {#deployment}

部署 index.html 所在的完整目录。通过 HTTPS 检查附件相对链接。限制访问权限，上传前审查日志、Trace、HAR 和截图。[文本脱敏](./hooks.md#redaction)不会清理附件。
