#!/usr/bin/env node
// Tags each browser test with the projects it does not need, so it runs once per theme or width that matters.
// A test that reads no theme, color, or picture gets `@any-theme`: the dark projects skip it.
// A test that sets its own viewport before its first expectation gets `@any-width`: the mobile projects skip it.
// Usage: node scripts/tag-browser-tests.mjs [--write]; without --write it lists the stale files and exits with 1.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as espree from 'espree';

export const ANY_THEME = '@any-theme';
export const ANY_WIDTH = '@any-width';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SPECS = join(ROOT, 'tests', 'e2e');
// Anything that can differ between the light and the dark theme, or that records how a screen looks.
const THEME_SIGNS = /theme|dark|colorScheme|emulateMedia|contrast|luminance|color|rgb\(|shadow|outline|background|opacity|screenshot\(/i;
// A test that reads the project or its viewport depends on the project's width.
const PROJECT_SIGNS = /viewportSize\(\)|testInfo|test\.info\(\)|project\.name|isMobile/;
const SETS_VIEWPORT = /setViewportSize\s*\(/;

const parse = source => espree.parse(source, { ecmaVersion: 'latest', sourceType: 'module', range: true });

/** Visit every node of a syntax tree with its ancestors, outermost first. */
function walk(node, visit, ancestors = []) {
    visit(node, ancestors);
    const inner = [...ancestors, node];
    for (const key of Object.keys(node)) {
        const value = node[key];
        for (const child of Array.isArray(value) ? value : [value]) {
            if (child && typeof child.type === 'string') {
                walk(child, visit, inner);
            }
        }
    }
}

const isFunction = node => node && ['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration'].includes(node.type);
const memberName = callee => (callee.type === 'MemberExpression' && callee.object.type === 'Identifier' && callee.property.type === 'Identifier'
    ? `${callee.object.name}.${callee.property.name}` : callee.type === 'Identifier' ? callee.name : '');

/** Collect the source text of every named function of a module, wherever it is declared. */
function functionTexts(source, tree = parse(source)) {
    const texts = {};
    walk(tree, (node) => {
        if (node.type === 'FunctionDeclaration' && node.id) {
            texts[node.id.name] = source.slice(...node.range);
        }
        else if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && isFunction(node.init)) {
            texts[node.id.name] = source.slice(...node.init.range);
        }
    });
    return texts;
}

/**
 * Close a sign over calls: a function shows it when its own text does, or when it calls a function that does.
 * @param {Record<string, string>} texts function name to source text
 * @param {RegExp} sign the sign to look for
 * @returns {Set<string>} the names of the functions that show the sign
 */
function withSign(texts, sign) {
    const names = new Set(Object.keys(texts).filter(name => sign.test(texts[name])));
    for (let grown = true; grown;) {
        grown = false;
        for (const [name, text] of Object.entries(texts)) {
            if (!names.has(name) && [...names].some(other => new RegExp(`\\b${other}\\s*\\(`, 'u').test(text))) {
                names.add(name);
                grown = true;
            }
        }
    }
    return names;
}

/** The position of the first call of any of the named functions in a text, or -1. */
function firstCall(text, names) {
    const positions = [...names].map(name => text.search(new RegExp(`\\b${name}\\s*\\(`, 'u'))).filter(position => position >= 0);
    return positions.length ? Math.min(...positions) : -1;
}

/**
 * Work out the tags of every test of one spec source, and the source with those tags written in.
 * @param {string} source the spec file's text
 * @param {Record<string, string>} helpers imported function name to its source text
 * @returns {{output: string, tests: Array<{title: string, tags: string[]}>}} the tagged source and its tests
 */
export function tagSource(source, helpers) {
    const tree = parse(source);
    const texts = { ...helpers, ...functionTexts(source, tree) };
    const themed = withSign(texts, THEME_SIGNS);
    const projectBound = withSign(texts, PROJECT_SIGNS);
    const resizing = withSign(texts, SETS_VIEWPORT);
    const hooks = new Map();
    const found = [];
    walk(tree, (node, ancestors) => {
        if (node.type !== 'CallExpression') {
            return;
        }
        // The scope of a hook or test is the callback of its nearest describe, or the whole file.
        const scopes = [tree, ...ancestors.filter((ancestor, index) => isFunction(ancestor) && ancestors[index - 1]?.type === 'CallExpression'
            && memberName(ancestors[index - 1].callee) === 'test.describe')];
        const name = memberName(node.callee);
        if (name === 'test.beforeEach') {
            const scope = scopes.at(-1);
            hooks.set(scope, `${hooks.get(scope) ?? ''}${source.slice(...node.range)}\n`);
        }
        else if (name === 'test' && isFunction(node.arguments.at(-1)) && node.arguments.length >= 2) {
            found.push({ node, scopes });
        }
    });
    const edits = [];
    const tests = found.map(({ node, scopes }) => {
        // The tags of an earlier run are no sign of a theme themselves.
        const untagged = text => text.replaceAll(ANY_THEME, '').replaceAll(ANY_WIDTH, '');
        const before = untagged(scopes.map(scope => hooks.get(scope) ?? '').join(''));
        const body = untagged(source.slice(...node.range));
        const all = before + body;
        const shows = (sign, names) => sign.test(all) || firstCall(all, names) >= 0;
        const tags = [];
        if (!shows(THEME_SIGNS, themed)) {
            tags.push(ANY_THEME);
        }
        // The viewport must be the test's own before anything is checked: in a hook, or ahead of the first expectation.
        const expectation = body.search(/\bexpect\s*[.(]/u);
        const resizeInBody = [body.search(SETS_VIEWPORT), firstCall(body, resizing)].filter(position => position >= 0);
        const resizedFirst = SETS_VIEWPORT.test(before) || firstCall(before, resizing) >= 0
            || (resizeInBody.length > 0 && (expectation < 0 || Math.min(...resizeInBody) < expectation));
        if (resizedFirst && !shows(PROJECT_SIGNS, projectBound)) {
            tags.push(ANY_WIDTH);
        }
        const [title, details] = node.arguments;
        if (node.arguments.length === 3 && !(details.type === 'ObjectExpression' && details.properties.length === 1 && details.properties[0].key.name === 'tag')) {
            throw new Error(`A test passes details other than a tag: ${source.slice(...title.range)}`);
        }
        const written = tags.length === 1 ? `{ tag: '${tags[0]}' }` : `{ tag: [${tags.map(tag => `'${tag}'`).join(', ')}] }`;
        const end = node.arguments.length === 3 ? details.range[1] : title.range[1];
        edits.push({ start: title.range[1], end, text: tags.length ? `, ${written}` : '' });
        return { title: source.slice(...title.range), tags };
    });
    let output = source;
    for (const edit of edits.sort((first, second) => second.start - first.start)) {
        output = output.slice(0, edit.start) + edit.text + output.slice(edit.end);
    }
    return { output, tests };
}

/** Read the functions that a spec file imports from other files of this repository, by their imported names. */
function importedHelpers(file, source) {
    const helpers = {};
    for (const node of parse(source).body.filter(item => item.type === 'ImportDeclaration' && item.source.value.startsWith('.'))) {
        const path = resolve(dirname(file), node.source.value);
        const texts = functionTexts(readFileSync(path, 'utf8'));
        for (const specifier of node.specifiers.filter(item => item.type === 'ImportSpecifier' && texts[item.imported.name])) {
            helpers[specifier.local.name] = texts[specifier.imported.name];
            // The functions a helper calls in its own file count too.
            Object.assign(helpers, Object.fromEntries(Object.entries(texts).filter(([name]) => !(name in helpers))));
        }
    }
    return helpers;
}

/** Tag every spec file, and return each file with its current and its tagged text. */
export function tagAll(folder = SPECS) {
    return readdirSync(folder).filter(name => name.endsWith('.spec.js')).sort().map((name) => {
        const file = join(folder, name);
        const source = readFileSync(file, 'utf8');
        return { name, file, source, ...tagSource(source, importedHelpers(file, source)) };
    });
}

/** The names of the spec files whose tags differ from what the rules say. */
export function staleFiles(folder = SPECS) {
    return tagAll(folder).filter(entry => entry.output !== entry.source).map(entry => entry.name);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const entries = tagAll();
    const stale = entries.filter(entry => entry.output !== entry.source);
    const tests = entries.flatMap(entry => entry.tests);
    const count = tag => tests.filter(test => test.tags.includes(tag)).length;
    console.log(`${tests.length} tests in ${entries.length} files: ${count(ANY_THEME)} with ${ANY_THEME}, ${count(ANY_WIDTH)} with ${ANY_WIDTH}.`);
    if (process.argv.includes('--write')) {
        stale.forEach(entry => writeFileSync(entry.file, entry.output));
        console.log(`Updated ${stale.length} files.`);
    }
    else if (stale.length) {
        console.log(`Stale tags in: ${stale.map(entry => entry.name).join(', ')}. Run with --write.`);
        process.exitCode = 1;
    }
}
