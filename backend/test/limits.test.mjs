// LEXIS — why a practice call was refused
//
// The app words its "you're out of time" message from `reason` and
// `minutes` in the 403 body (frontend/src/content/appText.js, `limits`), in
// Thai or English, and decides from `reason` whether to show the button that
// sells another pass. Get the reason wrong and nothing errors: someone who
// has paid is told their free trial is over, or a customer ready to buy
// again is given no way to.
//
// Same approach as the other suites: the real app.mjs, against a local
// server standing in for Supabase.
//
// Run: node test/limits.test.mjs

import http from 'node:http';

let passed = 0;
let failed = 0;
function check(name, ok, detail = '') {
  if (ok) { passed++; console.log(`PASS  ${name}`); }
  else { failed++; console.log(`FAIL  ${name}  ${detail}`); }
}

const USER = '00000000-0000-4000-8000-000000000001';
let profile = null;
const srv = http.createServer((req, res) => {
  const json = (o) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (req.url.startsWith('/auth/v1/user')) return json({ id: USER, aud: 'authenticated', email: 'x@example.com' });
  if (req.url.startsWith('/rest/v1/profiles')) return json(profile);
  res.writeHead(201); res.end();
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));

process.env.OPENAI_API_KEY = 'sk-placeholder';
process.env.SUPABASE_URL = `http://127.0.0.1:${srv.address().port}`;
process.env.SUPABASE_SERVICE_ROLE_KEY = 'placeholder-service-role-key';
process.env.STRIPE_SECRET_KEY = 'sk_test_placeholder';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_placeholder';

const app = (await import('../app.mjs')).default;
const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });

const DAY = 86400000;
const base = {
  id: USER, subscription_status: 'free_trial', subscription_tier: 'free', seconds_used: 0, max_allowed_seconds: 900,
  period_seconds_used: 0, period_started_at: null, access_expires_at: null, stripe_subscription_id: null
};
async function refuse(p) {
  profile = { ...base, ...p };
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/heartbeat`, {
    method: 'POST', headers: { Authorization: 'Bearer token' }
  });
  return { ...(await res.json()), status: res.status };
}
const usedUp = { subscription_status: 'active', subscription_tier: 'weekly', period_seconds_used: 10 ** 7, period_started_at: new Date(Date.now() - DAY).toISOString() };

let r = await refuse({ seconds_used: 900 });
check('a finished trial says so', r.status === 403 && r.error === 'TRIAL_EXHAUSTED' && r.reason === 'trial', JSON.stringify(r));

r = await refuse({ subscription_status: 'active', subscription_tier: 'weekly', access_expires_at: new Date(Date.now() - DAY).toISOString() });
check('an expired pass is not called a trial', r.status === 403 && r.error === 'TRIAL_EXHAUSTED' && r.reason === 'pass_ended', JSON.stringify(r));

r = await refuse({ ...usedUp, access_expires_at: new Date(Date.now() + 3 * DAY).toISOString() });
check('a pass out of minutes can be answered by buying another', r.status === 403 && r.error === 'FAIR_USE_REACHED' && r.reason === 'pass_minutes', JSON.stringify(r));
check('and carries the number of minutes', Number.isInteger(r.minutes) && r.minutes > 0 && r.message.includes(String(r.minutes)), JSON.stringify(r));

r = await refuse({ ...usedUp, stripe_subscription_id: 'sub_legacy' });
check('an old recurring plan is not told to buy again', r.status === 403 && r.reason === 'plan_minutes' && !/buy/i.test(r.message), JSON.stringify(r));

r = await refuse({ ...usedUp, stripe_subscription_id: 'sub_legacy', access_expires_at: new Date(Date.now() - DAY).toISOString() });
check('nor is one who also bought a pass that has run out', r.status === 403 && r.reason === 'plan_minutes', JSON.stringify(r));

r = await refuse({ seconds_used: 10 });
check('a trial with time left is not refused', r.status === 200, JSON.stringify(r));

for (const s of ['trial', 'pass_ended', 'pass_minutes', 'plan_minutes']) {
  const { APP_TEXT } = await import('../../frontend/src/content/appText.js');
  check(`the app has Thai and English for "${s}"`, ['en', 'th'].every((l) => APP_TEXT[l].limits[s]?.(150)?.length > 10));
}

console.log(`\n${passed} passed, ${failed} failed`);
server.close(); srv.close();
process.exit(failed ? 1 : 0);
