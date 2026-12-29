import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { parseSync } from 'vite';
import { groups } from '../docs/.vitepress/pages.mjs';
import { renderDeclarations } from '../docs/.vitepress/type-declarations.mjs';
import getDefaults from '../lib/default/options.js';

const pages = groups.flatMap(([, , items]) => items);
const files = pages.map(([slug]) => `${slug}.md`).sort();
assert.equal(new Set(files).size, files.length, 'Duplicate documentation slug');

const declarations = await readFile(new URL('../lib/index.d.ts', import.meta.url), 'utf8');
// VitePress does not check links from the npm README or JSDoc comments.
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
for (const [file, source] of [['README.md', readme], ['lib/index.d.ts', declarations]]) {
    const links = source.matchAll(/https:\/\/cenfun\.github\.io\/monocart-reporter\/(?:zh\/)?pages\/([\w-]+)\.html/g);
    for (const [, slug] of links) {
        assert.ok(files.includes(`${slug}.md`), `Unknown documentation page in ${file}: ${slug}`);
    }
}

const sectionsMarkdown = renderDeclarations(declarations);
const names = Array.from(declarations.matchAll(/^export (?:type|interface|function|class|const) (\w+)/gm), (match) => match[1]);
for (const name of new Set(names)) {
    assert.ok(sectionsMarkdown.includes(`## ${name} {#${name.toLowerCase()}}`), `Missing declaration: ${name}`);
}
const options = declarations.match(/export type MonocartReporterOptions = \{([\s\S]*?)^\}/m)[1];
const defaults = getDefaults();
const keys = Array.from(options.matchAll(/^ {4}(\w+)\??:/gm), (match) => match[1]);

const checkOptions = (source, folder) => {
    const sections = source.split(/^### /m).slice(1);
    assert.equal(sections.length, keys.length, `Option count mismatch in ${folder}pages/options.md`);
    for (const key of keys) {
        const heading = `\`${key}\` {#${key.toLowerCase()}}`;
        const section = sections.find((item) => item.startsWith(heading));
        assert.ok(section, `Missing ${heading} in ${folder}pages/options.md`);
        const value = section.match(/^- \*\*(?:Default:|默认值：)\*\* `(.+)`/m)?.[1];
        assert.equal(value, String(JSON.stringify(defaults[key])), `Incorrect default for ${key} in ${folder}pages/options.md`);
    }
};

const checkJavaScript = (code, file, line) => {
    // The options reference also shows individual properties, not whole modules.
    const fragment = file.endsWith('/options.md') && (/^\w+:/).test(code);
    const source = fragment ? `({\n${code}\n})` : code;
    const { errors } = parseSync('example.mjs', source);
    assert.equal(errors.length, 0, `${file}:${line}: ${errors[0]?.message}`);
};

const examples = async (folder) => {
    const dir = new URL(`../docs/${folder}pages/`, import.meta.url);
    const actual = (await readdir(dir)).filter((file) => file.endsWith('.md')).sort();
    assert.deepEqual(actual, files, `Navigation mismatch in ${dir.pathname}`);
    return Promise.all(files.map(async (file) => {
        const source = await readFile(new URL(file, dir), 'utf8');
        assert.match(source, /^# .+\r?\n/, `Missing title in ${folder}pages/${file}`);
        if (file === 'types.md') {
            assert.ok(source.includes('<!--@type-declarations-->'), `Missing declarations in ${folder}pages/types.md`);
        }
        if (file === 'options.md') {
            checkOptions(source, folder);
        }
        return Array.from(source.matchAll(/^(`{3,})([^\n]*)\n([\s\S]*?)^\1\s*$/gm), (match) => {
            const [, , language, code] = match;
            if (language.trim() === 'js') {
                checkJavaScript(code, `${folder}pages/${file}`, source.slice(0, match.index).split('\n').length);
            }
            // Compare flowchart structure without requiring identical translations.
            if (language.trim() === 'mermaid') {
                return code.replace(/^\s*acc(?:Title|Descr):.*$/gm, '').replace(/"[^"\n]*"/g, '""');
            }
            return code;
        });
    }));
};

const [en, zh] = await Promise.all([examples(''), examples('zh/')]);
files.forEach((file, index) => {
    assert.deepEqual(zh[index], en[index], `Examples differ in ${file}`);
});
console.log(`Checked ${files.length} documentation pages in both languages.`);
