# 趋势图

使用 [trend](./options.md#trend) 对比本次与历史测试结果。

## 读取上一次报告

保持 [JSON 输出](./options.md#json)开启，将 `trend` 指向上一次报告。请在输出目录外备份文件，避免目录清理后测试中断导致历史数据丢失。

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

## 通过回调加载历史数据

先将上一次报告的 JSON 保存到 `./history/previous.json`。在 CI 中，可通过异步回调读取上一次任务或服务器保存的结果。返回以下字段：

- `date`：上一次测试开始时间，毫秒时间戳。
- `duration`：上次测试耗时。
- `summary`：上次测试汇总。
- `trends`：更早的历史记录，不含上次测试本身。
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
