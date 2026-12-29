# Troubleshooting

## Missing report or attachments

Resolve `outputFile` from the working directory. Check for other shards cleaning that directory. Verify Playwright captured screenshots, then check `copyAttachments` and relative paths in the [output](./options.md#attachments).

## Trace does not open

Serve the report over HTTP instead of opening a local file. Check the URL, permissions and CORS in the network panel. See [Trace viewer](./trace.md).

## Missing coverage after merging

Check Node.js on both collection and merge workers. Confirm each shard generated raw coverage, not only HTML, and that raw files survived artifact transfer. See [coverage options](./coverage.md#coverage-options).
