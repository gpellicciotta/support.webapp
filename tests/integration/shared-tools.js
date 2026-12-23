import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

// The devops script exports its own interpreter under this name, so tests reuse the Python that holds support.python.
export const PYTHON_VARIABLE = 'SUPPORT_WEBAPP_PYTHON';

/**
 * Lists the checkouts whose installed tools a test may borrow: this checkout, then the main checkout of a linked worktree.
 * @param {string} root A folder inside the checkout.
 * @param {NodeJS.ProcessEnv} [env] The environment for the git call.
 * @returns {string[]} Absolute checkout roots, this checkout first.
 */
export function checkoutRoots(root, env = process.env) {
    const roots = [resolve(root)];
    const common = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, env, encoding: 'utf8' });
    if (common.status === 0) {
        // The common Git folder of every worktree sits inside the main checkout.
        const main = resolve(dirname(common.stdout.trim()));
        if (!roots.includes(main)) {
            roots.push(main);
        }
    }
    return roots;
}

/**
 * Picks the Python interpreter that holds support.python, never a global one.
 * @param {{ roots: string[], env?: NodeJS.ProcessEnv, platform?: string, exists?: (path: string) => boolean }} options
 * @returns {string | null} The exported interpreter, else the first checkout's virtual environment, else null.
 */
export function findPython({ roots, env = process.env, platform = process.platform, exists = existsSync }) {
    if (env[PYTHON_VARIABLE]) {
        return env[PYTHON_VARIABLE];
    }
    const relative = platform === 'win32' ? '.venv/Scripts/python.exe' : '.venv/bin/python';
    return roots.map((root) => join(root, relative)).find((path) => exists(path)) ?? null;
}

/**
 * Picks the first checkout's node_modules folder that holds every named package, skipping cache-only folders.
 * @param {{ roots: string[], packages: string[], exists?: (path: string) => boolean }} options
 * @returns {string | null} The node_modules folder, or null when no checkout holds every package.
 */
export function findNodeModules({ roots, packages, exists = existsSync }) {
    return roots.map((root) => join(root, 'node_modules'))
        .find((folder) => packages.every((name) => exists(join(folder, name, 'package.json')))) ?? null;
}
