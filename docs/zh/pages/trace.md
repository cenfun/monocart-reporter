# Trace 查看器

在线 Trace Viewer 需要通过 HTTP 或 HTTPS 读取跟踪文件，并允许跨域访问。

## 本地查看

```sh
# serve and open report
npx monocart show-report <path-to-report>

# serve report
npx monocart serve-report <path-to-report>
```
服务返回 `Access-Control-Allow-Origin: *`，支持 localhost 和 127.0.0.1。请只在可信环境中使用，不要公开敏感文件。

## 通过 HTTPS 访问

使用其他 IP 或域名时，依次传入私钥和证书路径，用逗号分隔。

```sh
npx monocart show-report <path-to-report> --ssl <path-to-key,path-to-cert>
```
示例：`npx monocart show-report monocart-report/index.html --ssl ssl/key.pem,ssl/cert.pem`

可用 [mkcert](https://github.com/FiloSottile/mkcert) 创建本地证书。

## 自定义查看器

通过 [traceViewerUrl](./options.md#traceviewerurl) 指定自建查看器的地址，保留 `{traceUrl}` 占位符。

```js
const reporterOptions = {
    name: 'My Test Report',
    outputFile: './monocart-report/index.html',
    // defaults to 'https://trace.playwright.dev/?trace={traceUrl}'
    traceViewerUrl: 'https://your-own-trace-viewer-url/?trace={traceUrl}'
};
```
