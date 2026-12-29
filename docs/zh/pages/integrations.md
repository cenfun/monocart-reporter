# 集成

使用 [onEnd](./hooks.md#onend) 在报告生成后发布测试摘要。[分片测试](./merge.md#merge-api)建议在合并报告时统一发送一次，避免每个 Worker 或分片重复通知。

以下示例改编自 [cenfun 的 Playwright 集成示例库](https://github.com/cenfun/playwright-reporter-integrations)（[MIT 许可](https://github.com/cenfun/playwright-reporter-integrations/blob/main/LICENSE)）。每节都链接到原始实现、配置和测试用例。附有截图的示例可点击「效果截图」查看完整版，本文精简了发送内容。

- **CI 与通知**：[GitHub Actions](#github-actions-summary)、[邮件](#send-email)、[Slack](#slack-webhook)、[Discord](#discord-webhook)、[Teams](#teams-webhook)、[钉钉](#dingtalk-webhook)、[企业微信](#weixin-webhook)和[飞书](#feishu-webhook)。
- **测试管理**：[TestRail](#testrail)、[Qase](#qase)、[Zephyr Scale](#zephyr-scale)、[Xray](#xray) 和 [BrowserStack](#browserstack)。

## 配置钩子 {#setup}

从下面选择一种通知方式，把代码放到 `onEnd` 的注释处。只需安装对应示例使用的依赖。[测试管理平台示例](#case-mapping)还需要从各节源码中引入客户端初始化逻辑。

::: warning 发送前请确认
将凭据和 Webhook 地址保存在受保护的环境变量中，仅在可信任务中设置 `PUBLISH_RESULTS=true`。建议先只发送统计数字，分享报告文件、截图、Trace 或日志前需分别审查内容。本地的 `htmlPath` 不是公开访问地址。
:::

```js
// playwright.config.js
const env = (key) => {
    const value = process.env[key];
    if (!value) throw new Error(`Missing ${key}`);
    return value;
};

module.exports = {
    reporter: [
        ['monocart-reporter', {
            onEnd: async (reportData, helper) => {
                if (process.env.PUBLISH_RESULTS !== 'true') return;

                const text = ['tests', 'passed', 'failed', 'flaky', 'skipped']
                    .map((key) => `${key}: ${reportData.summary[key].value}`)
                    .join(' | ');

                // Insert one integration here.
            }
        }]
    ]
};
```

### JSON Webhook {#json-webhooks}

如果示例调用了 `post`，请在 `module.exports` 上方添加以下函数。它使用 Node.js 的 `fetch`，超时时间为 10 秒，也适用于不返回响应体的服务。下例适用于接收 JSON 且不需要额外认证头的 Webhook。

```js
async function post(url, payload) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`Webhook HTTP ${response.status}`);
    if (response.headers.get('content-type')?.includes('application/json')) {
        return response.json();
    }
}
```

## GitHub Actions 任务摘要 {#github-actions-summary}

将结果表格写入工作流的任务摘要，无需 Webhook。安装 `@actions/core` 后，使用 GitHub Actions 提供的 `GITHUB_STEP_SUMMARY`，本地运行时跳过写入。完整示例还会列出失败用例的负责人。

```js
if (process.env.GITHUB_STEP_SUMMARY) {
    const { summary } = await import('@actions/core');
    const rows = ['tests', 'passed', 'failed', 'flaky', 'skipped']
        .map((key) => [key, String(reportData.summary[key].value)]);
    await summary.addHeading('Playwright', 2).addTable(rows).write();
}
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/github-actions-summary.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/screenshot.png)

## 邮件通知 {#send-email}

在运行 Playwright 的项目中安装 `nodemailer`，按邮件服务商调整配置，设置 `USERNAME`、`PASSWORD` 和 `MAIL_TO`。下例只发送摘要表格。原示例还附加了 `reportData.htmlPath`，但仅发送 HTML 文件不会包含其引用的截图和 Trace。

```js
const info = await helper.sendEmail({
    transport: {
        service: 'Hotmail',
        auth: { user: env('USERNAME'), pass: env('PASSWORD') }
    },
    message: {
        from: env('USERNAME'),
        to: env('MAIL_TO'),
        subject: 'Playwright test results',
        html: reportData.summaryTable
    }
});
if (!info) throw new Error('No mail transport available');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/send-email.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/screenshot.png)

## Slack Incoming Webhook {#slack-webhook}

固定发送到一个频道时，安装 `@slack/webhook`，将该频道的 Webhook 地址保存到 `SLACK_WEBHOOK_URL`。下例只发送统计数字。完整示例使用 Block Kit 分区展示，并列出失败用例的负责人。

```js
const { IncomingWebhook } = await import('@slack/webhook');
const webhook = new IncomingWebhook(env('SLACK_WEBHOOK_URL'));
await webhook.send({ text });
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/slack-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/screenshot.png)

## Slack Web API {#slack-web-api}

需要指定频道或上传图片时使用 Web API。安装 `@slack/web-api`，设置 `SLACK_TOKEN` 和 `SLACK_CHANNEL_ID`。完整示例用 Chromium 截取报告，再通过 `files.uploadV2` 上传。仅在需要上传时授予相应的文件权限。

```js
const { WebClient } = await import('@slack/web-api');
const slack = new WebClient(env('SLACK_TOKEN'));
await slack.chat.postMessage({
    channel: env('SLACK_CHANNEL_ID'),
    text
});
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/slack-web-api.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/screenshot.png)

## Discord {#discord-webhook}

将频道 Webhook 地址保存到 `DISCORD_WEBHOOK`。Discord 的消息字段是 `content`，不是 Slack 的 `text`。下例关闭了提及通知。完整示例使用 multipart 请求同时提交 `payload_json` 和报告截图。

```js
await post(env('DISCORD_WEBHOOK'), {
    content: text,
    allowed_mentions: { parse: [] }
});
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/discord-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/screenshot.png)

## Microsoft Teams {#teams-webhook}

将接收 Adaptive Card 的 Teams 工作流地址保存到 `TEAMS_WEBHOOK`。请核对工作流触发器的认证要求和消息格式。下例只发送一个文本块，原示例还展示了图表和结果列表。

```js
await post(env('TEAMS_WEBHOOK'), {
    type: 'message',
    attachments: [{
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
            type: 'AdaptiveCard',
            version: '1.2',
            body: [{ type: 'TextBlock', text, wrap: true }]
        }
    }]
});
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/teams-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/screenshot.png)

## 钉钉 {#dingtalk-webhook}

将群机器人地址保存到 `DINGTALK_WEBHOOK`。若启用了关键词校验，消息中必须包含指定关键词。启用加签时还需按平台要求添加时间戳和签名。即使 HTTP 状态为 200，也要检查 `errcode`。

```js
const result = await post(env('DINGTALK_WEBHOOK'), {
    msgtype: 'markdown',
    markdown: { title: 'Playwright', text: '### Playwright\n' + text }
});
if (result.errcode !== 0) throw new Error('DingTalk rejected the message');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/dingtalk-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/example.spec.js)

## 企业微信 {#weixin-webhook}

将群机器人的 key 保存到 `WEIXIN_WEBHOOK_KEY`，不是完整地址。下例发送 Markdown 摘要。完整版本还会发送截图并上传 HTML 文件，请在开启这些步骤前分别检查内容。

```js
const url = new URL('https://qyapi.weixin.qq.com/cgi-bin/webhook/send');
url.searchParams.set('key', env('WEIXIN_WEBHOOK_KEY'));
const result = await post(url, {
    msgtype: 'markdown',
    markdown: { content: text }
});
if (result.errcode !== 0) throw new Error('WeCom rejected the message');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/weixin-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/example.spec.js)

## 飞书 {#feishu-webhook}

将自定义机器人地址保存到 `FEISHU_WEBHOOK`。下例发送富文本消息，无需上传图片。完整示例另用 `FEISHU_APP_ID` 和 `FEISHU_APP_SECRET` 上传截图，再将返回的图片标识嵌入消息。

```js
const result = await post(env('FEISHU_WEBHOOK'), {
    msg_type: 'post',
    content: {
        post: {
            zh_cn: {
                title: 'Playwright',
                content: [[{ tag: 'text', text }]]
            }
        }
    }
});
if (result.code !== 0) throw new Error('Feishu rejected the message');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/feishu-webhook.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/example.spec.js)

## 关联外部用例 ID {#case-mapping}

以下五个示例展示**提交结果**的关键步骤，并非独立客户端。请从各节链接的源码中获取认证、项目和运行记录的初始化逻辑，替换示例 ID，核对 [SDK 版本](https://github.com/cenfun/playwright-reporter-integrations/blob/main/package.json)，再将下面的辅助函数放入 `onEnd`。

在[测试上方的注释](./custom-fields.md#fields-from-comments)中填写外部 ID，例如 `/** @testrail 2125 */`。未标记的测试不提交。向同一个目标运行记录提交时，请检查不同项目是否重复引用同一 ID。使用 Monocart 的 `caseType` 而非 Playwright 原始状态。以下示例遇到未映射的结果会报错，不会把重试后通过或跳过的用例直接记为通过。发送请求前请核对所有状态映射。

```js
const mappedCases = (field) => {
    const rows = helper.filter((row) => row.type === 'case' && row[field]);
    const ids = new Set(rows.map((row) => String(row[field])));
    if (!rows.length || ids.size !== rows.length) {
        throw new Error(`Missing or duplicate ${field} IDs`);
    }
    return rows;
};

const numericId = (value) => {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid case ID');
    return id;
};

const statusFor = (row, statuses) => {
    if (!Object.hasOwn(statuses, row.caseType)) {
        throw new Error(`Map this outcome first: ${row.caseType}`);
    }
    return statuses[row.caseType];
};
```

## TestRail {#testrail}

在测试注释中添加 `@testrail 2125`。在下方 `testrail-api` 示例中配置站点、项目、`USERNAME` 和 `PASSWORD`。用 `addRun` 创建运行记录，按用例 ID 批量提交结果，确认写入成功后再调用 `closeRun`。请核对当前站点的数字状态 ID。

```js
const results = mappedCases('testrail').map((row) => ({
    case_id: numericId(row.testrail),
    status_id: statusFor(row, { passed: 1, failed: 5 }),
    comment: 'Playwright: ' + row.caseType
}));
const added = await client.request('addResultsForCases', run.id, results);
if (!added) throw new Error('TestRail submission failed');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/testrail.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/screenshot.png)

## Qase {#qase}

用 `@qase 1` 指定用例 ID。设置 `QASE_TOKEN` 并替换示例项目代码。`qaseio` 示例先创建运行记录，再逐条写入结果和毫秒耗时，最后结束运行。提交前需明确如何处理重试后通过的用例。

```js
const results = mappedCases('qase').map((row) => ({
    case_id: numericId(row.qase),
    status: statusFor(row, { passed: 'passed', failed: 'failed', skipped: 'skipped' }),
    time_ms: row.duration
}));
for (const result of results) {
    await qase.results.createResult(project, runId, result);
}
await qase.runs.completeRun(project, runId);
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/qase.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/screenshot.png)

## Jira + Zephyr Scale {#zephyr-scale}

设置 `ZEPHYR_SCALE_TOKEN` 和 Jira 项目键。为测试添加 `@zephyr MON-T1` 这样的 Zephyr 用例键。通过 `testcycles` 创建测试周期后，为每个用例提交一条执行结果。请先在 Zephyr 项目中配置下列状态名称。

```js
const statuses = { passed: 'Passed', failed: 'Failed', flaky: 'Flaky', skipped: 'Skipped' };
const results = mappedCases('zephyr').map((row) => ({
    testCaseKey: row.zephyr,
    statusName: statusFor(row, statuses)
}));
for (const result of results) {
    const saved = await client.request('post', 'testexecutions', {
        projectKey,
        testCycleKey,
        ...result
    });
    if (!saved) throw new Error('Zephyr execution not saved');
}
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/zephyr-scale.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/screenshot.png)

## Jira + Xray {#xray}

用 `@xray MON-2` 指定 Jira 测试事项的键。Xray Cloud 示例使用 `XRAY_CLIENT_ID` 和 `XRAY_CLIENT_SECRET` 导入执行记录。请先核对状态名称。完整示例中另有 Jira 状态流转步骤，需要 `JIRA_TOKEN` 和当前工作流允许的流转 ID。

```js
const statuses = { passed: 'PASSED', failed: 'FAILED', flaky: 'FLAKY', skipped: 'SKIPPED' };
const tests = mappedCases('xray').map((row) => ({
    testKey: row.xray,
    status: statusFor(row, statuses)
}));
const execution = await xrayClient.request('post', 'import/execution', {
    info: { project, summary: 'Playwright ' + reportData.dateH },
    tests
});
if (!execution?.key) throw new Error('Xray import failed');
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/xray.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/screenshot.png)

## BrowserStack 测试管理 {#browserstack}

此示例更新的是测试管理平台中的结果，不是浏览器会话状态。设置 `BROWSERSTACK_API_KEY`，选择项目和已有的测试运行记录，再为测试添加 `@browserstack TC-99` 这样的用例键。确认目标运行记录中已包含这些用例。

```js
const endpoint = `/api/v2/projects/${project_id}/test-runs/${test_run_id}/results`;
const results = mappedCases('browserstack').map((row) => ({
    test_case_id: row.browserstack,
    test_result: {
        status: statusFor(row, { passed: 'passed', failed: 'failed' })
    }
}));
for (const result of results) {
    await client.post(endpoint, result);
}
```

[源码](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/browserstack.js) · [Playwright 配置](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/playwright.config.js) · [测试用例](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/example.spec.js) · [效果截图](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/screenshot.png)
