# 标签

## 添加标签

在测试或套件标题中添加以 `@` 开头的标签，也可使用 Playwright 的 `tag` 选项。

```js
const { test } = require('@playwright/test');

test('test title @smoke @critical', () => { });
test.describe('describe title @smoke @critical', () => { });

// new syntax for tag in playwright v1.42.0
test('test title', { tag: ['@smoke', '@critical'] }, () => { });
test.describe('describe title', { tag: ['@smoke', '@critical'] }, () => { });
```

## 自定义标签样式

通过 [tags](./options.md#tags) 按标签名或匹配规则设置样式。

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            tags: {
                smoke: {
                    style: {
                        background: '#6F9913'
                    },
                    description: 'This is Smoke Test'
                },
                critical: {
                    background: '#c00'
                },
                '/^feature(:|$)/': {
                    background: '#0066CC'
                }
            }
        }]
    ]
};
```

## 在独立列中展示标签

通过[自定义列](./custom-fields.md#custom-columns)将标签与标题分开展示。

```js
module.exports = {
    reporter: [
        ['list'],
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            tags: {
                // ...
            },
            columns: (defaultColumns) => {

                // disable title tags
                defaultColumns.find((column) => column.id === 'title').titleTagsDisabled = true;

                // add tags column
                const index = defaultColumns.findIndex((column) => column.id === 'type');
                defaultColumns.splice(index, 0, {
                    id: 'tags',
                    name: 'Tags',
                    width: 150,
                    formatter: 'tags'
                });
            }
        }]
    ]
};
```
参阅[完整示例](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/tags-column)
