# 报告概览

打开[在线报告](https://cenfun.github.io/monocart-reporter/report/)，或[生成自己的报告](./get-started.md)。下面以一个失败用例为例，从结果表格定位到具体的断言错误，再通过时间线查看各个 Worker 的运行情况。

## 按测试结果筛选 {#filter}

点击表格上方的 **Failed**，只查看失败用例。选择 **Flaky**，查看重试后通过的用例。点击 **Tests** 恢复显示全部结果。

图中共有 80 个用例，其中 13 个失败。**Example Case 2 Data Driven Test** 所在行同时显示了错误图标和回形针图标，打开用例即可查看断言错误和附件。

![结果表格中的状态筛选、测试层级和失败的数据驱动用例](/report-grid.webp)

## 分组与搜索 {#search}

- 点击项目、文件或套件旁的箭头展开用例。点击搜索框旁的齿轮，在 **Grouping Options** 中调整分组。若要设置初始层级，可配置 [groupOptions](./options.md#groupoptions)。
- 在 **Search** 中输入部分用例标题。要按负责人或 Jira 编号查找，先将对应的[自定义列设为可搜索](./custom-fields.md#searchable-fields)，再从搜索框下拉菜单的 **Searchable Fields** 中勾选该列。
- 要在表格中搜索[步骤副标题](./metadata.md#step-metadata)，先在 **Grouping Options** 中启用 **Step**，再在 **Searchable Fields** 中勾选 **Subtitle**。

## 排查失败用例 {#failure}

点击用例标题打开详情，启用 **Only Failed** 缩小步骤列表，再展开首个失败步骤。图中 `toBe` 断言期望得到字符串 `"wrong-index"`，实际收到的却是数字 `1`。

![用例详情中的失败断言、错误上下文和第一次重试的 Trace](/report-failure.webp)

打开附件前先核对重试标记。图中 **View trace** 对应 **Retry #1**，记录的是第一次重试，而非最初的失败。对比两次运行的错误上下文，确认失败原因是否一致。若 Trace 无法打开，请参阅 [Trace 查看器](./trace.md)；若找不到附件，请检查[附件路径](./options.md#attachments)。

要为用例添加说明或图表，请参阅 [Markdown 附件](./custom-fields.md#markdown-attachments)。

## 对比时间线与历史趋势 {#timeline}

点击右上角的列表图标打开汇总面板。配置[历史数据](./trend.md)后，**Trends** 可对比多次运行的结果。**Timeline** 则展示本次运行中各个 Worker 的活动。

![历史测试结果、四个 Worker 的时间线及 CPU 和内存曲线](/report-timeline.webp)

留意是否有较长时间只有一个 Worker 在执行测试。调整并发数前，先对照同一时段的 CPU 和内存曲线。并行任务的执行时间有重叠，各 Worker 的耗时之和不等于实际总耗时。
