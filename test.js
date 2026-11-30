// Run with the server up: PORT=3000 node test.js
const base = `http://localhost:${process.env.PORT || 3000}`;
const cases = [['/', 200], ['/ghost', 404], ['/deep/lost/page', 404], ['/weather/moon', 404], ['/this-page-does-not-exist', 404], ['/assets/app.js', 200], ['/assets/style.css', 200], ['/assets/nope.js', 404], ['/assets/../server.js', 404]];
(async () => { let bad = 0;
  for (const [p, want] of cases) { const r = await fetch(base + p, { redirect: 'manual' }); const ok = r.status === want; if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', p, r.status, `(want ${want})`); }
  process.exit(bad ? 1 : 0); })();
