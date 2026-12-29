# Tags

## Add tags

Add tags starting with `@` to test or suite titles, or use the Playwright `tag` option.

```js
const { test } = require('@playwright/test');

test('test title @smoke @critical', () => { });
test.describe('describe title @smoke @critical', () => { });

// new syntax for tag in playwright v1.42.0
test('test title', { tag: ['@smoke', '@critical'] }, () => { });
test.describe('describe title', { tag: ['@smoke', '@critical'] }, () => { });
```

## Customize tag styles

Map tag names or patterns to styles with [tags](./options.md#tags).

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

## Show tags in a separate column

Use [custom columns](./custom-fields.md#custom-columns) to separate tags from titles.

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
see [example](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/tags-column)
