---
layout: home
pageClass: reporter-home
hero:
  name: Monocart Reporter
  text: Playwright 测试报告
  tagline: 定位失败原因，自定义结果表格，分享交互式 HTML 报告。
  actions:
    - theme: brand
      text: 快速开始
      link: /zh/pages/get-started
    - theme: alt
      text: 在线演示
      link: https://cenfun.github.io/monocart-reporter/report/
    - theme: alt
      text: 配置项
      link: /zh/pages/options
features:
  - title: 定位失败
    details: 从套件逐层展开，查看失败步骤、Trace 与附件。
    link: /zh/pages/overview
  - title: 自定义表格
    details: 添加负责人、缺陷编号等可搜索字段。
    link: /zh/pages/custom-fields
  - title: 对比测试趋势
    details: 利用历史数据比较多次构建的耗时和结果。
    link: /zh/pages/trend
  - title: 代码覆盖率
    details: 采集并汇总各用例的 V8 覆盖率数据。
    link: /zh/pages/coverage
  - title: 分析网络请求
    details: 将 HAR 记录转换为可交互的网络报告。
    link: /zh/pages/network
  - title: 合并报告
    details: 将多个并行任务的结果和附件合并到一份报告中。
    link: /zh/pages/merge
---

## 浏览报告

[![交互式报告预览](../report.gif)](https://cenfun.github.io/monocart-reporter/report/)

## 在 Playwright 项目中安装

```sh
npm i -D monocart-reporter
```

[配置 Playwright →](./pages/get-started.md)
