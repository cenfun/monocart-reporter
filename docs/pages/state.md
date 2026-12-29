# Global state

Playwright workers and the reporter run in separate processes. Enable the local WebSocket server to share data through `useState`.

## Enable global state
```js
module.exports = {
    reporter: [
        ['list'],
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            state: {
                data: {
                    count: 0
                },
                server: {
                    // port: 8130
                },
                onClose: (data, config) => {
                    // save state data to global metadata
                    Object.assign(config.metadata, data);
                }
            }
        }]
    ]
};
```

## Read, write and remove data
```js
const { test } = require('@playwright/test');
const { useState } = require('monocart-reporter');
test('state test', async ({ browserName }) => {
    const state = useState({
        // port: 8130
    });

    const count = await state.get('count');
    console.log('count', count);

    await state.set('count', count + 1);

    await state.set({
        browser: browserName,
        someKey: 'some value'
    });

    const [browser, someKey] = await state.get('browser', 'someKey');
    console.log(browser, someKey);

    await state.remove('someKey');

    const all = await state.get();
    console.log(all);
});
```

## Worker messages {#worker-messages}

Use `get`, `set` and `remove` to share data. When a worker needs the main process to handle a request and return a result, pair `state.send()` with the reporter’s `state.onReceive` handler.

### Send a request from a worker

```js
const { test } = require('@playwright/test');
const { useState } = require('monocart-reporter');
test('state test send message', async () => {
    const state = useState({
        // port: 8130
    });
    const response = await state.send({
        testId: test.info().testId,
        data: 'my test data'
    });
    console.log('receive response on client', response);
});
```

### Handle the request in the main process

```js
module.exports = {
    reporter: [
        ['list'],
        ['monocart-reporter', {
            name: "My Test Report",
            outputFile: './monocart-report/index.html',
            state: {
                onReceive: function(message) {
                    const test = this.getTest(message.testId);
                    if (test) {
                        // current test
                    }
                    console.log('receive message on server', message);
                    return {
                        data: 'my response data'
                    };
                }
            }
        }]
    ]
};
```

Example: [Run selected tests sequentially with a shared lock](https://github.com/cenfun/monocart-reporter-examples/tree/main/tests/global-state)
