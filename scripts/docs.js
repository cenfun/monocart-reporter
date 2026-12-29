// Assemble the Pages artifact only after building a fresh site and demo report.
const fs = require('node:fs');
const path = require('node:path');

const temp = path.resolve(__dirname, '../.temp');
const site = path.join(temp, 'site');
const report = path.join(temp, 'monocart');
const zip = path.join(temp, 'monocart-zip/mr.zip');
const data = path.join(report, 'index.json');

for (const file of [path.join(site, 'index.html'), path.join(site, 'zh/index.html'), path.join(report, 'index.html'), data, zip]) {
    const stat = fs.statSync(file);
    if (!stat.isFile() || !stat.size) {
        throw new Error(`Invalid Pages input: ${file}`);
    }
}
JSON.parse(fs.readFileSync(data, 'utf8'));

// Preserve relative attachment URLs inside the demo. Never merge into a stale site.
const target = path.join(site, 'report');
fs.mkdirSync(target);
fs.cpSync(report, target, {
    recursive: true
});
// The trend loader and existing download links still use these root URLs.
fs.copyFileSync(data, path.join(site, 'index.json'));
fs.copyFileSync(zip, path.join(site, 'mr.zip'));
