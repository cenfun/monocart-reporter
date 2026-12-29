# 常见问题

## 报告或附件缺失

相对于工作目录解析 `outputFile`，确认其他分片没有清空同一目录。若截图缺失，先检查 Playwright 是否生成截图，再检查 `copyAttachments` 和[输出目录](./options.md#attachments)的相对路径。

## Trace 无法打开

通过 HTTP 服务访问，不要直接打开本地文件。在网络面板中检查跟踪文件地址、权限与跨域响应头。参见[Trace 查看器](./trace.md)。

## 合并后缺少覆盖率

检查采集端和合并端的 Node.js 版本。确认各分片除 HTML 外还生成了 raw 数据，且传输时未遗漏。参见[覆盖率配置](./coverage.md#coverage-options)。
