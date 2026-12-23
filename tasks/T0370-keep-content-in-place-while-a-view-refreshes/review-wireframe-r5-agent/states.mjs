// Start states and dynamic states of #wf-steady-refresh.
import { sleep } from './common.mjs';
const s = '#wf-steady-refresh';
const next = (page, outcome) => page.click(`${s} [data-wf-steady-refresh-next="${outcome}"]`);
const refresh = async page => { await page.click(`${s} [data-wf-steady-refresh-run="refresh"]`); await sleep(600); };
export const STATES = {
    'filled': { query: 'start=filled' },
    'empty': { query: 'start=empty' },
    'loading': { query: 'start=loading', wait: 0, act: async page => { await page.reload(); await sleep(800); } },
    'error': { query: 'start=error' },
    'readonly': { query: 'start=readonly' },
    'overview': { query: 'start=filled&tab=overview' },
    'readonly-overview': { query: 'start=readonly&tab=overview' },
    'agent-logs': { query: 'start=filled&tab=agent-logs' },
    'empty-agent-logs': { query: 'start=empty&tab=agent-logs' },
    'refresh-failed': { query: 'start=filled', act: async page => { await next(page, 'failed'); await refresh(page); } },
    'agent-logs-first-failed': { query: 'start=filled', act: async page => { await next(page, 'failed'); await page.click(`${s} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await sleep(600); } },
    'log-nested-failed': { query: 'start=filled', act: async page => { await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.'); await next(page, 'failed'); await page.click(`${s} .wf-steady-refresh-add button[type=submit]`); await sleep(800); } },
    'signed-out': { query: 'start=filled', act: async page => { await next(page, 'unauthorized'); await refresh(page); } },
    'add-log-401': { query: 'start=filled', act: async page => { await next(page, 'unauthorized'); await refresh(page); await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.'); await page.click(`${s} .wf-steady-refresh-add button[type=submit]`); await sleep(600); } },
    'step-401': { query: 'start=filled&tab=overview', act: async page => { await next(page, 'unauthorized'); await refresh(page); await page.click(`${s} .wf-steady-refresh-steps li:nth-child(3) .checkbox`); await sleep(600); } },
    'sign-in': { query: 'route=sign-in' },
    'sign-in-invalid': { query: 'route=sign-in', act: async page => { await page.fill('#wf-steady-refresh-token', 'wrong'); await page.click(`${s} [data-wf-steady-refresh-signin] button[type=submit]`); await sleep(600); } }
};
