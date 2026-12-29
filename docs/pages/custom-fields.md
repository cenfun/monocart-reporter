# Custom fields

To display an owner or Jira key, add a [custom column](#custom-columns) and populate the matching field on each row. For example, a column with `id: 'owner'` displays `row.owner`.

Choose how to populate the fields:

- [Source comments](#fields-from-comments) for static tests.
- [setMetadata](#dynamic-fields) for dynamically generated tests.
- [Data visitor](./hooks.md#visitor) to extract values from titles or annotations.

## Fields from comments {#fields-from-comments}

Use source comments to populate fields for static tests. [customFieldsInComments](./options.md#customfieldsincomments) is enabled by default:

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

Start each field with `@`, as in [JSDoc](https://jsdoc.app/). The example adds `owner` and `jira` to cases, steps and suites. You can also override an existing field such as `title`.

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

### Mermaid diagrams {#mermaid-diagrams}

To add a diagram at runtime instead of using a source comment, see [Markdown attachments](#markdown-attachments).

To display a flowchart in the `@description` field of a test comment, first [enable Mermaid](./options.md#mermaid) in the reporter configuration:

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
- Write Mermaid code in markdown:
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
see [Mermaid doc](https://mermaid.js.org/syntax/flowchart.html)

## Dynamic fields {#dynamic-fields}

Source comments work for static tests. Use `setMetadata()` to assign fields to individual cases, including those generated in a loop.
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

## Custom columns {#custom-columns}

The report uses [TurboGrid](https://github.com/cenfun/turbogrid) for its tree grid. For detailed definitions of all column properties, see the [TurboGrid `columnProps` reference](https://cenfun.github.io/turbogrid/#/api-doc?position=options.columnProps).

Use `columns` to modify the default tree grid. Match each column ID to a field on the row.
- `id` (String) Column id (required)
- `name` (String) Column name, shows in grid header
- `align` (String) left (default), center, right
- `width` (Number) Column width
- `minWidth`, `maxWidth` (Number) Default to 81 ~ 300
- `styleMap` (Object, String) Column style (css)
- `formatter` (Function) [column formatter](#column-formatters). Arguments: value, rowItem, columnItem, cellNode
- `sortable` (Boolean) Column sortable when click column header name
- `resizable` (Boolean) Column width resizable
- `searchable` (Boolean) Specifies whether the column is searchable
- `markdown` (Boolean) Specifies whether the column needs to use markdown conversion
- `detailed` (Boolean) Specifies whether the column needs to display the layout in detail (horizontal)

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

## Column formatters {#column-formatters}

> Note: The `formatter` function will be serialized into string via JSON, so closures, contexts, etc. will not work. Escape untrusted values before inserting them into HTML.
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

## Searchable fields {#searchable-fields}

Set `searchable: true` on a new or existing column to include it in the search options. This example enables search for the built-in `location` column.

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
When the Step level is enabled in Grouping Options, `Subtitle` also appears under Searchable Fields; no custom column is required. Case details always allow searching step subtitles.

## Markdown attachments {#markdown-attachments}

Use a custom field for a value you want to compare across rows. For longer notes or diagrams that belong to a single test, use `testInfo.attach()` instead. Attachments appear in the [case details](./overview.md#failure) without adding a column. For diagrams, [enable Mermaid](./options.md#mermaid) first.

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
