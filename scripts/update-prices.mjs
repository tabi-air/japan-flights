// 노선별 왕복 직항 가격을 조회해 prices.js 를 만듭니다. (Node 20 이상, 설치할 패키지 없음)
//   TRAVELPAYOUTS_TOKEN : 최근 검색에서 나온 이번 달·다음 달 최저가 (캐시 가격)
//   SERPAPI_KEY         : 앞으로 75일 동안의 날짜별 3박4일 구글 항공권 가격
// ORIGIN=ICN|GMP|CJJ 로 출발 공항을, ROUTES=ICN-FUK,ICN-KIX 로 노선을 골라 조회할 수 있습니다. 비우면 전체.
// 키는 둘 중 하나만 있어도 됩니다. 둘 다 있으면 노선마다 SerpApi 가격을 먼저 씁니다.
import fs from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url);
const TP = process.env.TRAVELPAYOUTS_TOKEN, SERP = process.env.SERPAPI_KEY;
const ACCOUNT_URL = process.env.ACCOUNT_URL || 'https://serpapi.com/account.json';
const TP_URL = process.env.TP_URL || 'https://api.travelpayouts.com/aviasales/v3/prices_for_dates';
const SERP_URL = process.env.SERP_URL || 'https://serpapi.com/search.json';
const now = process.env.NOW ? new Date(process.env.NOW) : new Date();
const today = new Date(now.getTime() + 9 * 36e5).toISOString().slice(0, 10); // 한국 날짜

const AIRLINE = { KE: '대한항공', OZ: '아시아나항공', LJ: '진에어', RS: '에어서울', BX: '에어부산', '7C': '제주항공', TW: '트리니티항공', ZE: '이스타항공', RF: '에어로케이', WE: '파라타항공', YP: '에어프레미아', ZG: '집에어', MM: '피치항공', JL: '일본항공', NH: '전일본공수', ET: '에티오피아항공' };
const load = (f, k) => { const w = {}; try { vm.runInNewContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), { window: w }); } catch (e) { if (e.code !== 'ENOENT') throw e; } return w[k]; };
const id = r => r.o + '-' + r.d;
const allRoutes = load('data.js', 'FLIGHT_DATA').routes;
const only = (process.env.ROUTES || '').toUpperCase().split(/[\s,]+/).filter(Boolean), origin = (process.env.ORIGIN || '').toUpperCase();
const unknown = only.filter(x => !allRoutes.some(r => id(r) === x));
if (unknown.length) { console.error('없는 노선 코드: ' + unknown.join(', ') + ' (예: ICN-FUK)'); process.exit(1); }
const selected = allRoutes.filter(r => only.length ? only.includes(id(r)) : !origin || r.o === origin);
const old = load('prices.js', 'FLIGHT_PRICES') || { at: null, left: null, tp: {}, serp: {} };

const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const weekday = s => '일월화수목금토'[new Date(s + 'T00:00:00Z').getUTCDay()];

async function getJson(base, params) {
  const url = base + '?' + new URLSearchParams(params);
  for (let i = 0; ; i++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(60000) }).catch(e => ({ ok: false, status: e.name }));
    if (res.ok) return res.json();
    // 키가 들어 있으므로 주소는 로그에 남기지 않음
    if (i >= 1 || [400, 401, 403, 429].includes(res.status)) { const e = new Error('HTTP ' + res.status); e.fatal = [401, 403, 429].includes(res.status); throw e; }
    await new Promise(r => setTimeout(r, 2000));
  }
}

async function fromTravelpayouts(r) {
  const months = [...new Set([today.slice(0, 7), addDays(today.slice(0, 8) + '01', 32).slice(0, 7)])];
  const found = [];
  for (const m of months) {
    const j = await getJson(TP_URL, { origin: r.o, destination: r.d, departure_at: m, return_at: m, one_way: 'false', direct: 'true', sorting: 'price', currency: 'krw', cy: 'krw', market: 'kr', limit: '100', token: TP });
    if ((j.currency || 'krw').toLowerCase() !== 'krw') throw new Error('원화가 아닌 응답: ' + j.currency);
    for (const t of j.data || []) {
      const dep = (t.departure_at || '').slice(0, 10), ret = (t.return_at || '').slice(0, 10), n = daysBetween(dep, ret);
      // 도시 단위로 섞여 올 수 있어 공항까지 맞는 직항 1~4박만 사용
      if (t.origin_airport !== r.o || t.destination_airport !== r.d || t.transfers || t.return_transfers || !(n >= 1 && n <= 4) || dep <= today || !(t.price > 0)) continue;
      found.push({ price: Math.round(t.price), priceBy: AIRLINE[t.airline] || t.airline, depart: dep, ret, time: (t.departure_at || '').slice(11, 16), checked: today });
    }
  }
  return found.sort((a, b) => a.price - b.price)[0];
}

// 노선당 한 번 조회로 앞으로 75일 동안의 날짜별 3박4일 직항 가격을 받음
const NIGHTS = 3, RANGE = 75;
async function fromSerpApi(r) {
  const j = await getJson(SERP_URL, { engine: 'google_flights_calendar', type: '1', departure_id: r.o, arrival_id: r.d, date_range_start: addDays(today, 1), date_range_end: addDays(today, RANGE), round_trip_days: NIGHTS, stops: '1', adults: '1', currency: 'KRW', gl: 'kr', hl: 'ko', api_key: SERP });
  if (!j.prices?.length) { if (j.error) console.log('SerpApi', r.o + '-' + r.d, j.error); return undefined; }
  const fly = s => !r.days || r.days === '?' || r.days.includes(weekday(s));
  const cal = {};
  for (const x of j.prices) if (x.price > 0 && daysBetween(x.outbound_date, x.return_date) === NIGHTS && fly(x.outbound_date) && fly(x.return_date)) cal[x.outbound_date] = x.price;
  const best = Object.keys(cal).sort().sort((a, b) => cal[a] - cal[b])[0];
  if (!best) return undefined;
  const all = [...r.al, ...(r.al2 || [])];
  // 이 조회는 항공사를 알려 주지 않으므로 한 항공사만 다니는 노선만 이름을 적음
  return { price: cal[best], priceBy: all.length === 1 ? all[0] : null, depart: best, ret: addDays(best, NIGHTS), nights: NIGHTS, cal, checked: today };
}

// 로그와 GitHub 실행 결과 화면에 함께 적음
function say(s) { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '- ' + s + '\n'); }
// 남은 무료 횟수. 이 조회는 횟수에 들어가지 않음
const searchesLeft = async () => (await getJson(ACCOUNT_URL, { api_key: SERP })).total_searches_left;

async function collect(name, fn, prev, routes) {
  const out = { ...prev }; let fail = 0, got = 0, next = 0, stop = null;
  await Promise.all([1, 2, 3].map(async () => {
    while (next < routes.length && !stop) {
      const r = routes[next++];
      // 결과가 없거나 실패하면 이전 가격(조회한 날짜가 함께 표시됨)을 그대로 둠
      try { const p = await fn(r); if (p) { out[id(r)] = p; got++; } }
      catch (e) { fail++; console.error(name, id(r), e.message); if (e.fatal) stop = e; }
    }
  }));
  if (stop) say(name + ': 키 오류 또는 한도 초과로 중단했습니다.');
  say(`${name}: ${routes.length}개 노선 중 ${got}개 가격 갱신, 실패 ${fail}`);
  return { out, got, ok: !stop && (!routes.length || fail < routes.length / 2) };
}

if (!TP && !SERP) { console.log('API 키가 없어 가격을 건너뜁니다.'); process.exit(0); }
const next = { at: old.at || old.serpAt || null, left: old.left ?? null, tp: old.tp || {}, serp: old.serp || {} };
let failed = false;
if (TP) { const r = await collect('Travelpayouts', fromTravelpayouts, next.tp, selected); next.tp = r.out; failed ||= !r.ok; if (r.got) next.at = today; }
if (SERP) {
  // noPrice: 구글 항공권에 가격이 없는 노선. 횟수를 아끼려고 전체 조회에서는 빼고, 노선을 직접 적었을 때만 조회
  const routes = selected.filter(r => only.length || !r.noPrice);
  const left = await searchesLeft();
  if (left < routes.length) { say(`SerpApi: 이번 조회에 ${routes.length}회가 필요한데 ${left}회 남아 조회하지 않았습니다. 출발 공항이나 노선을 좁혀 보세요.`); next.left = left; failed = true; }
  else {
    const r = await collect('SerpApi', fromSerpApi, next.serp, routes); next.serp = r.out; failed ||= !r.ok;
    if (r.got) next.at = today;
    next.left = await searchesLeft().catch(() => null);
    if (next.left != null) say(`SerpApi: 이번 달 남은 횟수 ${next.left}회`);
  }
}
// 출발일이 지난 가격은 버리고, 날짜별 가격은 남은 날짜로 최저가를 다시 고름
for (const k of ['tp', 'serp']) for (const key in next[k]) {
  const p = next[k][key];
  if (p.cal) {
    for (const d in p.cal) if (d <= today) delete p.cal[d];
    const best = Object.keys(p.cal).sort().sort((a, b) => p.cal[a] - p.cal[b])[0];
    if (best) { p.price = p.cal[best]; p.depart = best; p.ret = addDays(best, p.nights); }
  }
  if (p.depart <= today) delete next[k][key];
}
const sorted = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1));
next.tp = sorted(next.tp); next.serp = sorted(next.serp);
fs.writeFileSync(new URL('prices.js', ROOT), '/* 자동 생성 파일 — 직접 고치지 마세요 (scripts/update-prices.mjs) */\nwindow.FLIGHT_PRICES = ' + JSON.stringify(next, null, 1).replace(/"cal": \{[^}]*\}/g, m => m.replace(/\s+/g, '')) + ';\n');
if (failed) process.exitCode = 1;
