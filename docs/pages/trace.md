# Trace viewer

The [Playwright Trace Viewer](https://trace.playwright.dev/) must be able to fetch the trace file over HTTP or HTTPS. Opening the report with `file://` does not serve its attachments.

## Serve the report locally

```sh
# serve and open report
npx monocart show-report <path-to-report>

# serve report
npx monocart serve-report <path-to-report>
```
Use the server only in a trusted environment. It sends the header `Access-Control-Allow-Origin: *` to [allow requesting from any origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin). Use `http://localhost:port/` or `http://127.0.0.1:port/`

## Serve over HTTPS

For a remote host, pass the private key and certificate paths in that order, separated by a comma.

```sh
npx monocart show-report <path-to-report> --ssl <path-to-key,path-to-cert>
```
For example: `npx monocart show-report monocart-report/index.html --ssl ssl/key.pem,ssl/cert.pem`

You can create and install local CA with [mkcert](https://mkcert.dev)

## Custom trace viewer

Set [traceViewerUrl](./options.md#traceviewerurl) to your viewer URL. Keep the `{traceUrl}` placeholder.

```js
const reporterOptions = {
    name: 'My Test Report',
    outputFile: './monocart-report/index.html',
    // defaults to 'https://trace.playwright.dev/?trace={traceUrl}'
    traceViewerUrl: 'https://your-own-trace-viewer-url/?trace={traceUrl}'
};
```
