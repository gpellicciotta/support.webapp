import { it, expect, onTestFinished } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { PYTHON_VARIABLE, checkoutRoots, findNodeModules, findPython } from './shared-tools.js';

// A task worktree borrows the main checkout's installed tools when it has none of its own.
const roots = checkoutRoots(resolve('.'));
const python = findPython({ roots });
const setupHint = `Run "python scripts/devops.py check", set ${PYTHON_VARIABLE}, or bootstrap a .venv in one of: ${roots.join(', ')}.`;

// One adopter setup of ADR-0004 per look, so every look and every navigation kind runs its own checks.
const setups = [
    { look: 'neutral', options: ['--scroll', 'main', '--nav', 'sidebar', '--nav', 'bottom', '--action-bar', '--side-panel'] },
    { look: 'warm', options: ['--scroll', 'page', '--nav', 'breadcrumb', '--action-bar'] },
    { look: 'bright', options: ['--scroll', 'page', '--nav', 'menu', '--width', 'narrow', '--action-bar'] }
];

for (const { look, options } of setups) {
    it(`generates a ${look} app that passes its own checks and the conformance check`, () => {
        const folder = mkdtempSync(join(tmpdir(), 'design-generate-'));
        const app = join(folder, `sample-${look}`);
        const link = join(app, 'node_modules');
        onTestFinished(() => {
            // Remove the junction itself first, so the cleanup never reaches this repository's node_modules.
            if (existsSync(link)) {
                unlinkSync(link);
            }
            rmSync(folder, { recursive: true, force: true });
        });
        expect(python, `No Python interpreter with support.python. ${setupHint}`).not.toBeNull();
        const probe = spawnSync(python, ['-c', 'import support_python'], { encoding: 'utf8' });
        expect(probe.status, `${python} cannot import support_python. ${setupHint}\n${probe.stderr}`).toBe(0);
        const generate = spawnSync(python, ['scripts/devops.py', 'generate-app', `sample-${look}`, '--look', look,
            '--owner', 'Sample Owner', ...options, '-o', app], { cwd: resolve('.'), encoding: 'utf8' });
        expect(generate.status, generate.stdout + generate.stderr).toBe(0);
        expect(existsSync(join(app, '.git')) || existsSync(join(app, '.plan'))).toBe(false);
        const pin = JSON.parse(readFileSync(join(app, 'design.json'), 'utf8'));
        expect(pin).toMatchObject({ look, target: 'src/vendor/design', styles: ['src/css'] });

        const conformance = spawnSync(process.execPath, ['src/vendor/design/bin/check.mjs', '--format', 'json'], { cwd: app, encoding: 'utf8' });
        expect(conformance.status, conformance.stdout + conformance.stderr).toBe(0);

        // The generated app declares the same development tools as this repository, so it borrows an installed copy.
        const packages = Object.keys(JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')).devDependencies ?? {});
        const modules = findNodeModules({ roots, packages });
        expect(modules, `No node_modules holds ${packages.join(', ')}; run "npm ci" in one of: ${roots.join(', ')}.`).not.toBeNull();
        symlinkSync(modules, link, 'junction');
        const check = spawnSync(python, ['scripts/devops.py', 'check'], { cwd: app, encoding: 'utf8' });
        expect(check.status, `${check.stdout}\n${check.stderr}`.slice(-6000)).toBe(0);
    }, 600_000);
}
