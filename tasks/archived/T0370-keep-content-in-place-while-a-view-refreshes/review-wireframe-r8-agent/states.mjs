// Every start state the page offers, plus the dynamic states of #wf-steady-refresh.
import { S, sleep, next, refresh, click } from './common.mjs';
const signOut = async page => { await next(page, 'unauthorized'); await refresh(page); };
export const STATES = {
    filled: { query: 'start=filled' },
    empty: { query: 'start=empty' },
    loading: { query: 'start=loading', reloadText: true },
    error: { query: 'start=error' },
    readonly: { query: 'start=readonly' },
    overview: { query: 'start=filled&tab=overview' },
    'readonly-overview': { query: 'start=readonly&tab=overview' },
    'agent-logs': { query: 'start=filled&tab=agent-logs' },
    'empty-agent-logs': { query: 'start=empty&tab=agent-logs' },
    'empty-overview': { query: 'start=empty&tab=overview' },
    'diff-tab': { query: 'start=filled', act: page => click(page, `${S} .wf-steady-refresh-tabs a[data-key="diff"]`) },
    'refresh-failed': { query: 'start=filled', act: async page => { await next(page, 'failed'); await refresh(page); } },
    'agent-logs-first-failed': { query: 'start=filled', act: async page => { await next(page, 'failed'); await click(page, `${S} .wf-steady-refresh-tabs a[data-key="agent-logs"]`); await sleep(600); } },
    'log-nested-failed': { query: 'start=filled', act: async page => { await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.'); await next(page, 'failed'); await click(page, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(800); } },
    'first-load-401': { query: 'start=loading', act: async page => { await next(page, 'unauthorized'); await refresh(page, 2200); } },
    'signed-out': { query: 'start=filled', act: signOut },
    'add-log-401': { query: 'start=filled', act: async page => { await signOut(page); await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.'); await click(page, `${S} .wf-steady-refresh-add button[type=submit]`); await sleep(600); } },
    'step-401': { query: 'start=filled&tab=overview', act: async page => { await signOut(page); await click(page, `${S} .wf-steady-refresh-steps li:nth-child(3) input`); await sleep(600); } },
    'sign-in': { query: 'route=sign-in' },
    'sign-in-invalid': { query: 'route=sign-in', act: async page => { await page.fill('#wf-steady-refresh-token', 'wrong'); await click(page, `${S} [data-wf-steady-refresh-signin] button[type=submit]`); await sleep(600); } },
    'first-load-401-dismissed': { query: 'start=loading', act: async page => { await next(page, 'unauthorized'); await refresh(page, 2200); await click(page, `${S} [data-wf-steady-refresh-notice] .icon-button`); await sleep(200); } },
    'turn-wrap': { query: 'start=filled&tab=agent-logs', act: async page => { for (let i = 0; i < 7; i++) { await next(page, 'turn'); await refresh(page, 400); } } },
    'turn-past-max': { query: 'start=filled&tab=agent-logs', act: async page => { for (let i = 0; i < 9; i++) { await next(page, 'turn'); await refresh(page, 400); } } },
    'add-log-typed': { query: 'start=filled', act: async page => { await page.fill('#wf-steady-refresh-note', 'Checked the limiter under load.'); await sleep(100); } },
    'readonly-agent-logs': { query: 'start=readonly&tab=agent-logs' },
    'sign-in-typed': { query: 'route=sign-in', act: async page => { await page.fill('#wf-steady-refresh-token', 'abc'); await sleep(100); } },
    'sign-in-verifying': { query: 'route=sign-in&speed=slow', act: async page => { await page.fill('#wf-steady-refresh-token', 'abc'); await click(page, `${S} [data-wf-steady-refresh-signin] button[type=submit]`); await sleep(700); } }
};
