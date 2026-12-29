# 自定义字段

要显示负责人或 Jira 编号，先添加[自定义列](#custom-columns)，再为每行写入同名字段。例如，`id: 'owner'` 的列显示 `row.owner`。

根据数据来源选择写入方式：

- [源码注释](#fields-from-comments)：适合静态用例。
- [setMetadata](#dynamic-fields)：支持动态生成的用例。
- [数据访问器](./hooks.md#visitor)：集中处理标题或注解。

## 从注释提取字段 {#fields-from-comments}

用源码注释补充静态测试信息，无需引入额外依赖。
确保 [customFieldsInComments](./options.md#customfieldsincomments) 为 `true`（默认开启）：

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            // enable/disable custom fields in comments. Defaults to true.
            customFieldsInComments: true
        }]
    ]
};
```

在测试前添加注释。
> 每个字段都必须以 `@` 开头，类似 JSDoc。

下例在用例、步骤和套件上设置 owner、jira，也可以覆盖已有的 title 字段：
```js
/**
 * for file (comment file in the first line)
 * @owner FO
 */
const { test, expect } = require('@playwright/test');

/**
 * for case
 * @owner Kevin
 * @jira MCR-16888
 */
test('case title', () => {

});

/**
 * @description multiple lines text description
multiple lines text description
multiple lines text description
 * @jira MCR-16888
*/
test('case description', () => {

});

/**
 * for describe suite
 * @owner Mark
 * @jira MCR-16900
 */
test.describe('suite title', () => {

    test('case title', async ({}, testInfo) => {

        /**
         * rewrite assert step title "expect.toBe" to
         * @title my custom assert step title
         * @annotations important
         */
        expect(testInfo).toBe(test.info());

        // @owner Steve
        await test.step('step title', () => {

        });

    });

});

/**
 * rewrite "beforeAll hook" title to
 * @title do something before all
 */
test.beforeAll(() => {

});

/**
 * rewrite "beforeEach hook" title to
 * @title do something before each
 */
test.beforeEach(() => {

});
```

### Mermaid 图表 {#mermaid-diagrams}

如需在运行时添加图表而不是写入源码注释，请参阅 [Markdown 附件](#markdown-attachments)。

要在测试注释的 `@description` 字段中展示流程图，先在报告配置中[启用 Mermaid](./options.md#mermaid)：

```js
// playwright.config.js
module.exports = {
     reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            mermaid: {
                // mermaid script url, using mermaid CDN: https://www.jsdelivr.com/package/npm/mermaid
                scriptSrc: 'https://cdn.jsdelivr.net/npm/mermaid@latest/dist/mermaid.min.js',
                // mermaid config: https://mermaid.js.org/config/schema-docs/config.html
                config: {
                    startOnLoad: false
                }
            }
        }]
    ]
};
```
在 Markdown 中编写图表：
````js
const { test } = require('@playwright/test');

/**
 * @description Flowchart for Monocart Reporter
```mermaid
flowchart LR

A[Hard] -->|Text| B(Round)
B --> C{Decision}
C -->|One| D[Result 1]
C -->|Two| E[Result 2]
```
*/
test('case description', () => {

});
````
参阅 [Mermaid 文档](https://mermaid.js.org/)。

## 动态字段 {#dynamic-fields}

静态注释无法区分循环生成的测试。使用 `setMetadata()` 可以为每个动态用例单独指定字段，也适用于静态用例。
```js
const { test } = require('@playwright/test');
const { setMetadata } = require('monocart-reporter');
test.describe('Data Driven Tests with setMetadata(data, testInfo)', () => {
    const list = [{
        title: 'Example Case 1 Data Driven Test',
        owner: 'Jensen',
        jira: 'MCR-16889',
    }, {
        title: 'Example Case 2 Data Driven Test',
        owner: 'Mark',
        jira: 'MCR-16899'
    }];
    list.forEach((item, i) => {
        test(item.title, () => {
            setMetadata({
                owner: item.owner,
                jira: item.jira
            }, test.info());

            //expect(1).toBe(1);

        });
    });
});
```

## 自定义列 {#custom-columns}

报告中的树形表格使用 [TurboGrid](https://github.com/cenfun/turbogrid) 组件。完整的列属性定义和说明请参阅 [TurboGrid 的 `columnProps` 文档](https://cenfun.github.io/turbogrid/#/api-doc?position=options.columnProps)。

在 `columns` 回调中修改树形表格的列。常用属性：
- `id`：必填，匹配行数据中的字段名。
- `name`：表头文字。
- `align`：left（默认）、center 或 right。
- `width`：列宽。
- `minWidth` 和 `maxWidth`：默认宽度范围为 81 到 300。
- `styleMap`：CSS 样式。
- [formatter](#column-formatters)：接收 value、rowItem、columnItem 和 cellNode。
- `sortable`：点击表头排序。
- `resizable`：允许拖动调整宽度。
- `searchable`：参与搜索。
- `markdown`：转换 Markdown 内容。
- `detailed`：横向显示详细内容。

```js
// playwright.config.js
module.exports = {
    reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',

            // custom columns
            columns: (defaultColumns) => {

                // insert custom column(s) before a default column
                const index = defaultColumns.findIndex((column) => column.id === 'duration');
                defaultColumns.splice(index, 0, {
                    // define the column in reporter
                    id: 'owner',
                    name: 'Owner',
                    align: 'center',
                    searchable: true,
                    styleMap: {
                        'font-weight': 'normal'
                    }
                }, {
                    // another column for JIRA link
                    id: 'jira',
                    name: 'JIRA Key',
                    width: 100,
                    searchable: true,
                    styleMap: 'font-weight:normal;',
                    formatter: (key) => {
                        if (typeof key !== 'string' || !/^[A-Z][A-Z0-9]*-\d+$/.test(key)) {
                            return '';
                        }
                        return `<a href="https://your-jira-url/${key}" target="_blank" rel="noopener">${key}</a>`;
                    }
                });

            }
        }]
    ]
};
```

## 列格式化 {#column-formatters}

> 格式化函数会序列化为字符串，不能依赖外部闭包或上下文。返回 HTML 时务必转义不可信数据。
```js
// playwright.config.js
module.exports = {
     reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            columns: (defaultColumns) => {

                // duration formatter
                const durationColumn = defaultColumns.find((column) => column.id === 'duration');
                durationColumn.formatter = function(value, rowItem, columnItem) {
                    if (typeof value === 'number' && value) {
                        return `<i>${value.toLocaleString()} ms</i>`;
                    }
                    return value;
                };

                // title formatter
                // Note: The title shows the tree style, it is a complicated HTML structure
                // it is recommended to format title base on previous.
                const titleColumn = defaultColumns.find((column) => column.id === 'title');
                titleColumn.formatter = function(value, rowItem, columnItem, cellNode) {
                    const previousFormatter = this.getFormatter('tree');
                    const v = previousFormatter(value, rowItem, columnItem, cellNode);
                    if (rowItem.type === 'step') {
                        return `${v}<div style="position:absolute;top:0;right:5px;">✅</div>`;
                    }
                    return v;
                };

            }
        }]
    ]
};
```

## 可搜索字段 {#searchable-fields}

将新列或已有列的 `searchable` 设为 `true`，即可将该字段加入搜索选项。下例为内置的 `location` 列启用搜索。

```js
// playwright.config.js
module.exports = {
     reporter: [
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            columns: (defaultColumns) => {
                const locationColumn = defaultColumns.find((column) => column.id === 'location');
                locationColumn.searchable = true;
            }
        }]
    ]
};
```
在分组选项中启用 Step 后，搜索字段会自动出现 Subtitle，不需要添加自定义列。用例详情始终支持搜索副标题。

## Markdown 附件 {#markdown-attachments}

需要跨行比较的数据适合放在自定义字段中。如果只为某个用例添加长文本或图表，可改用 `testInfo.attach()`。附件显示在[用例详情](./overview.md#failure)中，无需新增列。展示图表前请先[启用 Mermaid](./options.md#mermaid)。

```js
const { test } = require('@playwright/test');

test('checkout notes', async ({}, testInfo) => {
    await testInfo.attach('text/markdown:', {
        contentType: 'text/markdown',
        body: '### Checkout\n- Add item\n- Confirm order'
    });

    await testInfo.attach('text/mermaid:', {
        contentType: 'text/mermaid',
        body: 'flowchart LR\nCart --> Checkout --> Confirmation'
    });
});
```
