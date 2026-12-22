import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { onRequest } from '../functions/api/public-metrics.js';

const origin = 'https://willgrow.pages.dev';
const sample = { id: '26bdd61f-e879-402e-8ff6-0a04ebf4d7e9', page: 'speaking', action: 'booking', source: 'chatgpt', test: true };
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./public-metrics-schema.sql', import.meta.url), 'utf8'));
  const env = { PUBLIC_METRICS: {
    prepare(sql) { return { bind(...values) { return { sql, values }; } }; },
    async batch(statements) { db.exec('BEGIN'); try { const values = statements.map(s => db.prepare(s.sql).run(...s.values)); db.exec('COMMIT'); return values; } catch(e) { db.exec('ROLLBACK'); throw e; } },
  } };
  return { db, env };
}
function request(body = sample, headers = {}, method = 'POST') {
  return new Request(origin + '/api/public-metrics', { method, headers: { Origin: origin, 'Sec-Fetch-Site': 'same-origin', 'Content-Type': 'application/json', ...headers }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) });
}
test('duplicate delivery counts once, QA stays separate, expired receipts preserve totals', async () => {
  const { db, env } = setup();
  const send = body => onRequest({ request: request(body), env });
  assert.equal((await send(sample)).status, 204);
  assert.equal((await send(sample)).status, 204);
  await send({ ...sample, id: crypto.randomUUID(), test: false });
  assert.deepEqual(db.prepare('SELECT test, clicks FROM daily_clicks ORDER BY test').all().map(x => ({...x})), [{ test: 0, clicks: 1 }, { test: 1, clicks: 1 }]);
  db.prepare('INSERT INTO click_receipts VALUES(?,?,?,?,?,?)').run(crypto.randomUUID(), '2020-01-01', 'home', 'phone', 'unknown', 1);
  await send(sample);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM click_receipts WHERE day='2020-01-01'").get().n, 0);
  assert.equal(db.prepare("SELECT clicks FROM daily_clicks WHERE day='2020-01-01'").get().clicks, 1);
  db.close();
});
test('rejects cross-site, arbitrary fields, malformed and large inputs; respects privacy signals', async () => {
  const { db, env } = setup();
  for (const [req, status] of [
    [request(sample, { Origin: 'https://unrelated.example' }), 403],
    [request(sample, { 'Sec-Fetch-Site': 'cross-site' }), 403],
    [request({...sample, student_name: 'not-collected'}), 400],
    [request({...sample, action: 'enrollment'}), 400],
    [request({...sample, page: '/private-students'}), 400],
    [request({...sample, source: 'raw-user-query'}), 400],
    [request('invalid json'), 400], [request('x'.repeat(513)), 413],
    [request(sample, { 'Content-Type': 'text/plain' }), 415],
    [request(sample, {}, 'GET'), 405],
    [request(sample, { DNT: '1' }), 204], [request(sample, { 'Sec-GPC': '1' }), 204],
  ]) assert.equal((await onRequest({request: req, env})).status, status);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM daily_clicks').get().n, 0);
  assert.equal((await onRequest({ request: request(), env: {} })).status, 503);
  db.close();
});
test('client keeps direct navigation, strips personal URL data, debounces and tolerates network failure', () => {
  let handler;
  const bodies = [];
  class Element { closest() { return { href: 'https://m.booking.naver.com/booking/13/bizes/1365988/items/7577083' }; } }
  const context = {
    location: { pathname: '/programs/speaking/', search: '?utm_source=chatgpt.com&student=secret&measurement_test=1' },
    navigator: {}, document: { referrer: 'https://chatgpt.com/c/private-thread', addEventListener(type, fn) { handler = fn; } },
    Element, URL, URLSearchParams, crypto,
    fetch(url, options) { bodies.push({url, payload: JSON.parse(options.body)}); return Promise.reject(new Error('offline')); },
  };
  const script = readFileSync(new URL('../public/consultation-metrics.js', import.meta.url), 'utf8');
  vm.runInNewContext(script, context);
  const event = { isTrusted: true, defaultPrevented: false, target: new Element(), preventDefault() { throw new Error('Must not block navigation'); } };
  handler(event); handler(event);
  assert.equal(bodies.length, 1);
  assert.equal(bodies[0].payload.source, 'chatgpt');
  assert.equal(bodies[0].payload.test, true);
  assert.equal(JSON.stringify(bodies).includes('secret'), false);
  assert.equal(JSON.stringify(bodies).includes('private-thread'), false);
  handler = undefined;
  vm.runInNewContext(script, {...context, navigator: {doNotTrack: '1'}});
  assert.equal(handler, undefined);
});

test('only verified academy map links count as directions and retain QA separation', () => {
  const script = readFileSync(new URL('../public/consultation-metrics.js', import.meta.url), 'utf8');
  for (const [href, expectedCount] of [
    ['https://map.naver.com/p/entry/place/1694768560', 1],
    ['https://place.map.kakao.com/63452265', 1],
    ['https://www.google.com/maps?cid=6076773154571855206', 1],
    ['https://place.map.kakao.com/other-place', 0],
    ['https://www.google.com/maps?cid=other-place', 0],
    ['https://learnenglish.britishcouncil.org/', 0],
  ]) {
    let handler;
    const bodies = [];
    class Element { closest() { return { href }; } }
    vm.runInNewContext(script, {
      location: { pathname: '/programs/phonics/', search: '?measurement_test=1' },
      navigator: {}, document: { referrer: '', addEventListener(type, fn) { handler = fn; } },
      Element, URL, URLSearchParams, crypto,
      fetch(url, options) { bodies.push(JSON.parse(options.body)); return Promise.resolve(); },
    });
    handler({ isTrusted: true, defaultPrevented: false, target: new Element(), preventDefault() { throw new Error('Must not block map navigation'); } });
    assert.equal(bodies.length, expectedCount, href);
    if (expectedCount) {
      assert.equal(bodies[0].action, 'directions');
      assert.equal(bodies[0].test, true);
      assert.equal(bodies[0].page, 'phonics');
    }
  }
});

test('AI, search and owned social referrals remain separate without sending source URLs', async () => {
  const script = readFileSync(new URL('../public/consultation-metrics.js', import.meta.url), 'utf8');
  const { db, env } = setup();
  for (const [referrer, query, expected] of [
    ['https://gemini.google.com/app/private-thread', '', 'gemini'],
    ['https://www.google.com/search?q=private-query', '', 'google'],
    ['https://www.google.co.kr/search?q=private-query', '', 'google'],
    ['https://chat.openai.com/c/private-thread', '', 'chatgpt'],
    ['https://www.perplexity.ai/search/private-thread', '', 'perplexity'],
    ['https://blog.naver.com/willgrowtj/223866580817', '', 'naver'],
    ['https://pf.kakao.com/_xmdkSn', '', 'kakao'],
    ['https://place.map.kakao.com/63452265', '', 'kakao'],
    ['https://l.instagram.com/?u=private-query', '', 'instagram'],
    ['', 'utm_source=gemini', 'gemini'],
    ['', 'utm_source=instagram.com', 'instagram'],
    ['', 'utm_source=raw-private-query', 'unknown'],
    ['https://gemini.google.com.unrelated.example/private-query', '', 'other'],
    ['https://notinstagram.com/private-query', '', 'other'],
    ['https://willgrow.pages.dev/programs/phonics/', '', 'other'],
    ['', '', 'unknown'],
  ]) {
    let handler;
    const bodies = [];
    class Element { closest() { return { href: 'https://m.booking.naver.com/booking/13/bizes/1365988/items/7577083' }; } }
    vm.runInNewContext(script, {
      location: { pathname: '/programs/phonics/', search: '?measurement_test=1&' + query },
      navigator: {}, document: { referrer, addEventListener(type, fn) { handler = fn; } },
      Element, URL, URLSearchParams, crypto,
      fetch(url, options) { bodies.push(JSON.parse(options.body)); return Promise.resolve(); },
    });
    handler({ isTrusted: true, defaultPrevented: false, target: new Element() });
    assert.equal(bodies[0].source, expected, referrer || query || 'no referrer');
    assert.equal(bodies[0].test, true);
    assert.equal(JSON.stringify(bodies).includes('private-'), false);
    assert.equal((await onRequest({ request: request(bodies[0]), env })).status, 204);
  }
  assert.equal(db.prepare('SELECT SUM(clicks) AS n FROM daily_clicks WHERE test=1').get().n, 16);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM daily_clicks WHERE test=0').get().n, 0);
  db.close();
});

test('every public sitemap page sends only approved page codes and private routes stay silent', async () => {
  const script = readFileSync(new URL('../public/consultation-metrics.js', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  assert.ok(paths.includes('/taeseong-elementary/'));
  const { db, env } = setup();
  for (const pathname of [...paths, '/stamp-tier/', '/site-statistics', '/api/', '/unknown/']) {
    for (const navigator of [{}, {globalPrivacyControl: true}, {doNotTrack: '1'}]) {
      let handler;
      const bodies = [];
      class Element { closest() { return {href:'https://map.naver.com/p/entry/place/1694768560'}; } }
      vm.runInNewContext(script, {
        location: { pathname, search: '?measurement_test=1' }, navigator,
        document: { referrer: '', addEventListener(type, fn) { handler = fn; } },
        Element, URL, URLSearchParams, crypto,
        fetch(url, options) { bodies.push(JSON.parse(options.body)); return Promise.resolve(); },
      });
      if (!paths.includes(pathname) || Object.keys(navigator).length) {
        assert.equal(handler, undefined, pathname);
        continue;
      }
      handler({ isTrusted: true, target: new Element() });
      assert.equal(bodies.length, 1);
      assert.equal(bodies[0].page, pathname.split('/').filter(Boolean).pop() || 'home');
      assert.equal(bodies[0].test, true);
      assert.equal((await onRequest({request: request(bodies[0]), env})).status, 204);
    }
  }
  assert.equal(db.prepare('SELECT COUNT(DISTINCT page) AS n FROM daily_clicks WHERE test=1').get().n, paths.length);
  db.close();
});
