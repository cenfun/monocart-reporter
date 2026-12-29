import { readFileSync } from 'node:fs';
import { normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from 'vite';

const file = fileURLToPath(new URL('../../lib/index.d.ts', import.meta.url));
const marker = '<!--@type-declarations-->';

const codeBlock = (text) => {
    // JSDoc examples can contain their own Markdown fences.
    const fence = '`'.repeat(Math.max(3, ... (text.match(/`+/g) || []).map((run) => run.length + 1)));
    return `${fence}ts\n${text}\n${fence}`;
};

export const renderDeclarations = (source) => {
    const { program, errors } = parseSync(file, source);
    if (errors.length) {
        throw new Error(`${file}: ${errors[0].message}`);
    }
    // Keep imports and re-exports together. Slice from the previous statement's
    // end so each named declaration retains its leading comments and formatting.
    const sections = new Map();
    let previous = 0;
    for (const node of program.body) {
        const name = node.declaration?.id?.name || '';
        const text = source.slice(previous, node.end).trim();
        previous = node.end;
        if (!sections.has(name)) {
            sections.set(name, []);
        }
        sections.get(name).push(text);
    }
    const anchors = new Set(['type-declarations', 're-exports']);
    return Array.from(sections, ([name, parts]) => {
        const block = codeBlock(parts.join('\n\n'));
        if (!name) {
            return block;
        }
        const anchor = name.toLowerCase();
        if (anchors.has(anchor)) {
            throw new Error(`Duplicate type declaration anchor: ${anchor}`);
        }
        anchors.add(anchor);
        return `## ${name} {#${anchor}}\n\n${block}`;
    }).join('\n\n');
};

// Expand before Markdown rendering so the outline and local search see the headings.
export const typeDeclarations = (md) => {
    md.core.ruler.before('normalize', 'reporter-type-declarations', (state) => {
        if (state.src.includes(marker)) {
            state.src = state.src.replace(marker, () => renderDeclarations(readFileSync(file, 'utf8')));
            state.env.includes ??= [];
            state.env.includes.push(file);
        }
    });
};

// VitePress 1.x needs a restart to re-index non-Markdown changes in local search.
export const typeDeclarationsReload = () => ({
    name: 'reporter-type-declarations-reload',
    apply: 'serve',
    configureServer(server) {
        server.watcher.add(file);
    },
    handleHotUpdate({ file: changed, server }) {
        if (normalize(changed) === normalize(file)) {
            server.watcher.emit('change', fileURLToPath(new URL('./config.mjs', import.meta.url)));
        }
    }
});
