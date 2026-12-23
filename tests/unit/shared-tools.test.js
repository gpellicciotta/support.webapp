import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { PYTHON_VARIABLE, checkoutRoots, findNodeModules, findPython } from '../integration/shared-tools.js';

const posix = (path) => path.replaceAll('\\', '/');

describe('findPython', () => {
    const roots = ['/work/task', '/work/main'];

    it('prefers the interpreter the devops script exported', () => {
        const env = { [PYTHON_VARIABLE]: '/opt/python/bin/python' };
        expect(findPython({ roots, env, platform: 'linux', exists: () => true })).toBe('/opt/python/bin/python');
    });

    it('falls back to this checkout\'s virtual environment', () => {
        const found = findPython({ roots, env: {}, platform: 'linux', exists: () => true });
        expect(posix(found)).toBe('/work/task/.venv/bin/python');
    });

    it('falls back to the main checkout\'s virtual environment from a worktree without one', () => {
        const exists = (path) => posix(path).startsWith('/work/main/');
        const found = findPython({ roots, env: {}, platform: 'linux', exists });
        expect(posix(found)).toBe('/work/main/.venv/bin/python');
    });

    it('uses the Windows virtual environment layout', () => {
        const found = findPython({ roots, env: {}, platform: 'win32', exists: () => true });
        expect(posix(found)).toBe('/work/task/.venv/Scripts/python.exe');
    });

    it('returns null instead of a global interpreter when no checkout has a virtual environment', () => {
        expect(findPython({ roots, env: {}, platform: 'linux', exists: () => false })).toBeNull();
    });
});

describe('findNodeModules', () => {
    const roots = ['/work/task', '/work/main'];
    const packages = ['eslint', '@stylistic/eslint-plugin'];

    it('uses this checkout\'s node_modules when it holds every package', () => {
        expect(posix(findNodeModules({ roots, packages, exists: () => true }))).toBe('/work/task/node_modules');
    });

    it('skips a node_modules that holds only caches and uses the main checkout\'s', () => {
        const exists = (path) => posix(path).startsWith('/work/main/node_modules/');
        expect(posix(findNodeModules({ roots, packages, exists }))).toBe('/work/main/node_modules');
    });

    it('skips a node_modules that lacks one of the packages', () => {
        const exists = (path) => !posix(path).startsWith('/work/task/node_modules/@stylistic/');
        expect(posix(findNodeModules({ roots, packages, exists }))).toBe('/work/main/node_modules');
    });

    it('returns null when no checkout holds every package', () => {
        expect(findNodeModules({ roots, packages, exists: () => false })).toBeNull();
    });
});

describe('checkoutRoots', () => {
    const git = (cwd, ...args) => {
        const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
        expect(result.status, result.stderr).toBe(0);
    };

    it('lists only the checkout itself for a main checkout', () => {
        const folder = realpathSync(mkdtempSync(join(tmpdir(), 'shared-tools-')));
        try {
            git(folder, 'init', '--quiet');
            expect(checkoutRoots(folder)).toEqual([resolve(folder)]);
        }
        finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });

    it('adds the main checkout after a linked worktree', () => {
        const folder = realpathSync(mkdtempSync(join(tmpdir(), 'shared-tools-')));
        const main = join(folder, 'main');
        const task = join(folder, 'task');
        try {
            mkdirSync(main);
            git(main, 'init', '--quiet');
            writeFileSync(join(main, 'README.md'), 'Sample\n');
            git(main, 'add', 'README.md');
            git(main, '-c', 'user.name=Sample', '-c', 'user.email=sample@example.com', 'commit', '--quiet', '-m', 'Sample');
            git(main, 'worktree', 'add', '--quiet', task);
            expect(checkoutRoots(task)).toEqual([resolve(task), resolve(main)]);
        }
        finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });

    it('lists only the folder itself outside a Git repository', () => {
        const folder = realpathSync(mkdtempSync(join(tmpdir(), 'shared-tools-')));
        try {
            expect(checkoutRoots(folder, { ...process.env, GIT_CEILING_DIRECTORIES: resolve(folder, '..') })).toEqual([resolve(folder)]);
        }
        finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });
});
