# Integrations

Use [onEnd](./hooks.md#onend) to publish a summary after the report is written. For [sharded tests](./merge.md#merge-api), notify once from the merged report rather than from each worker or shard.

The recipes below adapt [cenfun’s Playwright integration examples](https://github.com/cenfun/playwright-reporter-integrations) ([MIT license](https://github.com/cenfun/playwright-reporter-integrations/blob/main/LICENSE)). Each section links to the original implementation, configuration, test and, where available, a screenshot. The examples here use smaller payloads than the screenshots.

- **CI and notifications:** [GitHub Actions](#github-actions-summary), [email](#send-email), [Slack](#slack-webhook), [Discord](#discord-webhook), [Teams](#teams-webhook), [DingTalk](#dingtalk-webhook), [WeCom](#weixin-webhook) and [Feishu](#feishu-webhook).
- **Test management:** [TestRail](#testrail), [Qase](#qase), [Zephyr Scale](#zephyr-scale), [Xray](#xray) and [BrowserStack](#browserstack).

## Configure the hook {#setup}

Choose one notification below and insert its code at the comment in `onEnd`. Install only the packages that recipe needs. The [test management examples](#case-mapping) also need the client setup from their linked source.

::: warning Before sending
Use protected environment variables for credentials and webhook URLs. Enable `PUBLISH_RESULTS=true` only in trusted jobs. Send counts first; review report files, screenshots, traces and logs separately before sharing them. A local `htmlPath` is not a public URL.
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

### JSON webhooks {#json-webhooks}

For snippets that call `post`, add this function above `module.exports`. It uses Node.js `fetch`, limits the wait to 10 seconds and handles services that return no body. The examples assume a webhook that accepts JSON without additional authentication headers.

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

## GitHub Actions job summary {#github-actions-summary}

Write a table to the workflow run’s summary, without a webhook. Install `@actions/core`. GitHub Actions supplies `GITHUB_STEP_SUMMARY`; skip the write when running locally. The full example also lists owners of failed cases.

```js
if (process.env.GITHUB_STEP_SUMMARY) {
    const { summary } = await import('@actions/core');
    const rows = ['tests', 'passed', 'failed', 'flaky', 'skipped']
        .map((key) => [key, String(reportData.summary[key].value)]);
    await summary.addHeading('Playwright', 2).addTable(rows).write();
}
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/github-actions-summary.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/github-actions-summary/screenshot.png)

## Email {#send-email}

Install `nodemailer` in the project running Playwright. Configure your provider and set `USERNAME`, `PASSWORD` and `MAIL_TO`. The example below sends the summary table only. The original also attaches `reportData.htmlPath`; linked screenshots and traces do not travel with a standalone HTML file.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/send-email.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/send-email/screenshot.png)

## Slack Incoming Webhook {#slack-webhook}

For a single channel, install `@slack/webhook` and store the channel’s incoming webhook URL in `SLACK_WEBHOOK_URL`. This sends the counts only. The full example adds Block Kit sections and identifies owners of failed tests.

```js
const { IncomingWebhook } = await import('@slack/webhook');
const webhook = new IncomingWebhook(env('SLACK_WEBHOOK_URL'));
await webhook.send({ text });
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/slack-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-webhook/screenshot.png)

## Slack Web API {#slack-web-api}

Choose the Web API when the bot needs to select a channel or upload an image. Install `@slack/web-api` and configure `SLACK_TOKEN` and `SLACK_CHANNEL_ID`. The full example uses Chromium to capture the report and `files.uploadV2` to upload it. Grant file access only if you use that part.

```js
const { WebClient } = await import('@slack/web-api');
const slack = new WebClient(env('SLACK_TOKEN'));
await slack.chat.postMessage({
    channel: env('SLACK_CHANNEL_ID'),
    text
});
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/slack-web-api.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/slack-web-api/screenshot.png)

## Discord {#discord-webhook}

Set `DISCORD_WEBHOOK` to the channel webhook URL. Discord expects `content` rather than Slack’s `text`. This version disables mentions. The full example uses a multipart request with `payload_json` and a report screenshot.

```js
await post(env('DISCORD_WEBHOOK'), {
    content: text,
    allowed_mentions: { parse: [] }
});
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/discord-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/discord-webhook/screenshot.png)

## Microsoft Teams {#teams-webhook}

Set `TEAMS_WEBHOOK` to a Teams workflow endpoint configured to accept Adaptive Cards. Match the trigger’s authentication and payload requirements. This example sends one text block; the original card also shows a chart and a list of results.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/teams-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/teams-webhook/screenshot.png)

## DingTalk {#dingtalk-webhook}

Set `DINGTALK_WEBHOOK` to the group robot URL. Include the configured keyword in the message if the robot requires one. Signed robots also require a timestamp and signature. Check `errcode` even for HTTP 200.

```js
const result = await post(env('DINGTALK_WEBHOOK'), {
    msgtype: 'markdown',
    markdown: { title: 'Playwright', text: '### Playwright\n' + text }
});
if (result.errcode !== 0) throw new Error('DingTalk rejected the message');
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/dingtalk-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/dingtalk-webhook/example.spec.js)

## WeCom {#weixin-webhook}

Set `WEIXIN_WEBHOOK_KEY` to the group robot key, not the full URL. The example sends Markdown. The full version also sends an image and uploads the HTML as a file; review both before enabling those steps.

```js
const url = new URL('https://qyapi.weixin.qq.com/cgi-bin/webhook/send');
url.searchParams.set('key', env('WEIXIN_WEBHOOK_KEY'));
const result = await post(url, {
    msgtype: 'markdown',
    markdown: { content: text }
});
if (result.errcode !== 0) throw new Error('WeCom rejected the message');
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/weixin-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/weixin-webhook/example.spec.js)

## Feishu {#feishu-webhook}

Set `FEISHU_WEBHOOK` to the custom bot URL. The rich-text post below needs no image upload. The full example also uses `FEISHU_APP_ID` and `FEISHU_APP_SECRET` to upload a screenshot and embed the returned image key.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/feishu-webhook.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/feishu-webhook/example.spec.js)

## Map cases to external IDs {#case-mapping}

The following five snippets show the **result submission** step, not standalone clients. Start with the linked adapter for authentication and project or run selection. Replace its sample IDs, check the [SDK versions](https://github.com/cenfun/playwright-reporter-integrations/blob/main/package.json), and use the helpers below inside `onEnd`.

Put the external ID in a [comment above the test](./custom-fields.md#fields-from-comments), for example `/** @testrail 2125 */`. Untagged tests are excluded. For a single target run, check that IDs are unique across projects. Map Monocart’s `caseType`, not the raw Playwright status. The examples reject unmapped outcomes rather than recording flaky or skipped cases as passed. Confirm all status mappings before making requests.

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

Add `@testrail 2125` to a test comment. In the linked `testrail-api` adapter, configure the host, project, `USERNAME` and `PASSWORD`. Create a run with `addRun`, submit results by case ID, then call `closeRun` only after a successful write. Confirm the numeric status IDs in your instance.

```js
const results = mappedCases('testrail').map((row) => ({
    case_id: numericId(row.testrail),
    status_id: statusFor(row, { passed: 1, failed: 5 }),
    comment: 'Playwright: ' + row.caseType
}));
const added = await client.request('addResultsForCases', run.id, results);
if (!added) throw new Error('TestRail submission failed');
```

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/testrail.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/testrail/screenshot.png)

## Qase {#qase}

Use `@qase 1` for the case ID. Set `QASE_TOKEN` and replace the sample project code. The `qaseio` example creates a run, adds each result with its duration in milliseconds and completes the run. Decide how to represent flaky results before submitting them.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/qase.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/qase/screenshot.png)

## Jira + Zephyr Scale {#zephyr-scale}

Set `ZEPHYR_SCALE_TOKEN` and the Jira project key. Tag each test with a Zephyr case key such as `@zephyr MON-T1`. Create a cycle with `testcycles`, then submit an execution per case. The status names below must exist in that Zephyr project.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/zephyr-scale.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/zephyr-scale/screenshot.png)

## Jira + Xray {#xray}

Use `@xray MON-2` for the Jira test issue key. The Xray Cloud adapter uses `XRAY_CLIENT_ID` and `XRAY_CLIENT_SECRET` to import an execution. Check the status names first. The separate Jira transition in the full example needs `JIRA_TOKEN` and a transition valid for your workflow.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/xray.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/xray/screenshot.png)

## BrowserStack Test Management {#browserstack}

This example updates Test Management, not the browser session. Set `BROWSERSTACK_API_KEY`, choose a project and an existing test run, and add a case key such as `@browserstack TC-99`. Verify the target run contains the selected cases.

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

[Source](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/browserstack.js) · [Playwright config](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/playwright.config.js) · [Example test](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/example.spec.js) · [Screenshot](https://github.com/cenfun/playwright-reporter-integrations/blob/9483e1307b1790aa434f77019921f49cdf7d56ea/browserstack/screenshot.png)
