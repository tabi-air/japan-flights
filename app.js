(function () {
  'use strict';
  const D = window.FLIGHT_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => n.toLocaleString('ko-KR');
  const won = n => num(n) + '원';
  const glyph = n => '<svg class="glyph" aria-hidden="true"><use href="#glyph-' + n + '"></use></svg>';

  /* ---- 저장 (중국 버전과 같은 도메인에 올려도 섞이지 않도록 jf_ 로 구분) ---- */
  const store = (s, k, v) => { try { if (v === undefined) return s().getItem(k); if (v === null) s().removeItem(k); else s().setItem(k, v); } catch (e) { return null; } };
  const ls = (k, v) => store(() => localStorage, k, v), ss = (k, v) => store(() => sessionStorage, k, v);

  /* ---- 노선 ---- */
  const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  const P = window.FLIGHT_PRICES || {};
  // 자동 조회 가격을 우선 쓰고(SerpApi → Travelpayouts), 없으면 data.js 에 적힌 가격. 출발일이 지난 가격은 숨김
  function priceOf(r) {
    const id = r.o + '-' + r.d, t = (P.tp || {})[id];
    let s = (P.serp || {})[id];
    if (s && s.cal) { // 날짜별 가격은 아직 남은 날짜 중 최저가로
      const best = Object.keys(s.cal).filter(d => d > today).sort().sort((a, b) => s.cal[a] - s.cal[b])[0];
      s = best && Object.assign({}, s, { price: s.cal[best], depart: best, ret: new Date(Date.parse(best) + s.nights * 864e5).toISOString().slice(0, 10) });
    }
    const auto = [s && Object.assign({ src: '구글 항공권' }, s), t && Object.assign({ src: '최근 검색 최저가' }, t)].find(x => x && x.depart > today);
    if (auto) return Object.assign(auto, { bag: null, priceBy: auto.priceBy || '항공사는 예약처에서 확인', detail: (auto.time ? '가는 편 ' + auto.time + ' 출발. ' : '') + auto.checked + ' ' + auto.src + ' 기준. 지금 가격과 수하물은 예약처에서 확인하세요.' });
    if (r.price && (r.depart || D.depart) > today) return { src: D.source };
    return { price: null };
  }
  const routes = D.routes.map(r => {
    const a = D.airports[r.d];
    return Object.assign({ al2: [] }, r, priceOf(r), { id: r.o + '-' + r.d, name: a[0], region: a[1], tripCity: a[2], from: D.origins[r.o] });
  });
  const hasPrice = r => typeof r.price === 'number' && r.price > 0;
  const starred = r => ls('jf_star_' + r.id) === '1';

  /* ---- 날짜 ---- */
  const WD = '일월화수목금토';
  const utc = s => new Date(s + 'T00:00:00Z');
  const wd = s => WD[utc(s).getUTCDay()];
  const md = s => (utc(s).getUTCMonth() + 1) + '/' + utc(s).getUTCDate();
  const mdw = s => md(s) + '(' + wd(s) + ')';
  const nights = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
  const priceDates = r => [r.depart || D.depart, r.ret || D.ret];
  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(utc(s));
  let dep = ss('jf_dep'), ret = ss('jf_ret');
  if (!validDate(dep) || !validDate(ret) || ret < dep || dep < today) {
    dep = D.depart; ret = D.ret;
    if (dep <= today) { // 기본 날짜가 지나면 2주 뒤 화~금으로
      const t = Date.now() + 9 * 36e5 + 14 * 864e5, iso = ms => new Date(ms).toISOString().slice(0, 10);
      const d = t + (9 - new Date(t).getUTCDay()) % 7 * 864e5;
      dep = iso(d); ret = iso(d + 3 * 864e5);
    }
  }

  /* ---- 예약 링크 (직항만) ---- */
  const naverUrl = (r, a, b, n) => 'https://flight.naver.com/flights/international/' + r.o + ':airport-' + r.d + ':airport-' + a.replace(/-/g, '') + '/' + r.d + ':airport-' + r.o + ':airport-' + b.replace(/-/g, '') + '?adult=' + n + '&isDirect=true&fareType=Y';
  const tripUrl = (r, a, b, n) => 'https://kr.trip.com/flights/showfarefirst?dcity=' + (r.o === 'CJJ' ? 'cjj' : 'sel') + '&acity=' + r.tripCity + '&dairport=' + r.o.toLowerCase() + '&aairport=' + r.d.toLowerCase() + '&ddate=' + a + '&rdate=' + b + '&triptype=rt&class=y&quantity=' + n + '&nonstoponly=on&locale=ko-KR&curr=KRW';
  const googleUrl = (r, a, b) => 'https://www.google.com/travel/flights?hl=ko&gl=kr&curr=KRW&q=' + encodeURIComponent('Flights from ' + r.o + ' to ' + r.d + ' on ' + a + ' through ' + b);
  const link = (url, label, cls) => '<a class="f-link-btn ' + (cls || '') + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ' + glyph('arrow-right') + '</a>';
  const links = (r, a, b) => '<div class="f-btn-row">' +
    [1, 2].map(n => link(naverUrl(r, a, b, n), '네이버 (' + n + '인)', 'only-pax' + n) + link(tripUrl(r, a, b, n), '트립닷컴 (' + n + '인)', 'sub only-pax' + n)).join('') +
    link(googleUrl(r, a, b), '구글 플라이트', 'sub') + '</div>';
  const paxPair = (price, cls) => '<div class="' + cls + ' only-pax1">' + won(price) + '</div><div class="' + cls + ' only-pax2">' + won(price * 2) + '</div>';
  const starBtn = r => '<button type="button" class="star-btn" data-star="' + r.id + '" aria-label="' + esc(r.from + ' ' + r.name) + ' 찜하기">' + glyph('star') + '</button>';
  const dayText = r => r.days === '?' ? '요일 확인 필요' : r.days ? r.days.split('').join('·') + ' 운항' : '매일';
  const offDays = r => r.days && r.days !== '?' ? [dep, ret].filter(s => !r.days.includes(wd(s))) : [];

  /* ---- 전체 노선 ---- */
  let origin = ss('jf_origin') || 'ALL';
  function carriersShort(r) { const all = r.al.concat(r.al2); return all.slice(0, 3).join('·') + (all.length > 3 ? ' 외 ' + (all.length - 3) : ''); }
  // 고른 날짜의 가격 (자동 조회한 날짜별 가격이 있고 여행 기간이 같을 때)
  const calPrice = r => r.cal && nights(dep, ret) === r.nights && r.cal[dep];
  function routeCard(r, open) {
    const off = offDays(r);
    const [pa, pb] = priceDates(r);
    return '<div class="f-item' + (open ? ' open' : '') + '" data-id="' + r.id + '"><div class="f-main" role="button" tabindex="0"><div class="f-left"><div class="f-info">' +
      '<div class="f-city">' + (origin === 'ALL' || origin === 'STAR' ? '<span class="from">' + esc(r.from) + '</span> ' : '') + esc(r.name) + ' <span class="f-code">' + r.d + '</span></div>' +
      '<div class="f-sub">' + esc(carriersShort(r)) + ' · ' + dayText(r) + '</div>' +
      (off.length ? '<div class="badge-card">' + off.map(mdw).join(', ') + '엔 안 떠요</div>' : '') + '</div></div>' +
      '<div class="f-right"><div class="f-price-col">' + (hasPrice(r) ? paxPair(r.price, 'f-price') + '<div class="f-unit">' + md(pa) + '~' + md(pb) + '</div>' : '<div class="f-unit">' + (r.noPrice ? '자동 조회 안 됨' : '가격 확인 전') + '</div>') + '</div>' + starBtn(r) + '</div></div>' +
      '<div class="f-detail">' +
      (r.al.length ? '<div>운항 확인: ' + esc(r.al.join(', ')) + '</div>' : '') +
      (r.al2.length ? '<div>추가 확인 필요: ' + esc(r.al2.join(', ')) + '</div>' : '') +
      (hasPrice(r) ? '<div>' + '최저 ' + mdw(priceDates(r)[0]) + '~' + mdw(priceDates(r)[1]) + ' · ' + esc(r.priceBy) + '. ' + esc(r.detail) + '</div>' : '') +
      (calPrice(r) ? '<div><b>' + md(dep) + '~' + md(ret) + ' 1인 ' + won(calPrice(r)) + '</b></div>' : '') +
      (r.note ? '<div>' + esc(r.note) + '</div>' : '') + links(r, dep, ret) + '</div></div>';
  }
  function renderRoutes() {
    const openIds = new Set([...document.querySelectorAll('#routeList .f-item.open')].map(e => e.dataset.id));
    const list = routes.filter(r => origin === 'ALL' || (origin === 'STAR' ? starred(r) : r.o === origin));
    $('routeList').innerHTML = list.length ? D.regions.map(g => {
      const rs = list.filter(r => r.region === g);
      return rs.length ? '<h3 class="region">' + esc(g) + '</h3>' + rs.map(r => routeCard(r, openIds.has(r.id))).join('') : '';
    }).join('') : '<p class="note">아직 찜한 노선이 없습니다. 노선 옆의 별표를 누르면 여기에 모입니다.</p>';
    bind($('routeList'));
    const chips = [['ALL', '전체', routes.length]].concat(Object.keys(D.origins).map(o => [o, D.origins[o], routes.filter(r => r.o === o).length]), [['STAR', '★ 찜', routes.filter(starred).length]]);
    $('originChips').innerHTML = chips.map(c => '<button type="button" class="chip' + (c[0] === origin ? ' active' : '') + '" aria-pressed="' + (c[0] === origin) + '" data-origin="' + c[0] + '">' + c[1] + ' ' + c[2] + '</button>').join('');
  }
  $('originChips').addEventListener('click', e => {
    const b = e.target.closest('[data-origin]'); if (!b) return;
    origin = b.dataset.origin; ss('jf_origin', origin); renderRoutes();
    $('originChips').querySelector('.active').focus();
  });
  function setDates(a, b) {
    if (!validDate(a) || !validDate(b)) return;
    dep = a; ret = b < a ? a : b;
    $('dep').value = dep; $('ret').value = ret; $('ret').min = dep;
    const n = nights(dep, ret);
    $('dateInfo').textContent = mdw(dep) + ' ~ ' + mdw(ret) + (n ? ' · ' + n + '박' + (n + 1) + '일' : ' · 당일');
    ss('jf_dep', dep); ss('jf_ret', ret); renderRoutes();
  }
  $('dep').min = today;
  $('dep').addEventListener('change', e => {
    // 출발일을 옮기면 여행 기간을 유지한 채 귀국일도 같이 옮김
    if (!validDate(e.target.value)) return;
    const b = new Date(utc(e.target.value).getTime() + nights(dep, ret) * 864e5).toISOString().slice(0, 10);
    setDates(e.target.value, b);
  });
  $('ret').addEventListener('change', e => setDates(dep, e.target.value));

  /* ---- TOP 5 ---- */
  const priced = routes.filter(hasPrice).sort((a, b) => a.price - b.price);
  $('topList').innerHTML = priced.slice(0, 5).map((r, i) => {
    const [a, b] = priceDates(r), n = nights(a, b);
    return '<div class="f-item' + (i === 0 ? ' open' : '') + '" data-id="' + r.id + '"><div class="f-main" role="button" tabindex="0"><div class="f-left"><div class="f-rank">' + (i + 1) + '</div><div class="f-info">' +
      '<div class="f-city"><span class="from">' + esc(r.from) + '</span> ' + esc(r.name) + ' <span class="f-code">' + r.d + '</span>' + (r.bag ? ' <span class="badge-bag">' + esc(r.bag) + '</span>' : ' <span class="badge-card">수하물 확인 필요</span>') + '</div>' +
      '<div class="f-sub">' + esc(r.priceBy) + ' · ' + mdw(a) + '~' + mdw(b) + ' · ' + n + '박' + (n + 1) + '일</div></div></div>' +
      '<div class="f-right"><div class="f-price-col">' + paxPair(r.price, 'f-price') + '<div class="f-unit only-pax1">1인 왕복</div><div class="f-unit only-pax2">2인 추정</div></div>' + starBtn(r) + '</div></div>' +
      '<div class="f-detail"><div>' + esc(r.detail) + '</div>' + links(r, a, b) + '</div></div>';
  }).join('');
  $('topNote').textContent = '전체 ' + routes.length + '개 노선 중 가격을 확인한 ' + priced.length + '개만 비교한 순위입니다. 노선마다 날짜가 다를 수 있습니다.';

  /* ---- 맨 위 ---- */
  $('heroSub').textContent = Object.values(D.origins).join('·') + ' 출발 · 직항 ' + routes.length + '개 노선';
  if (priced.length) {
    const r = priced[0], [a, b] = priceDates(r);
    $('heroBest').innerHTML = '<div class="hero-label">확인한 가격 중 최저 · ' + esc(r.from) + '→' + esc(r.name) + ' ' + md(a) + '~' + md(b) + '</div>' +
      '<div class="hero-price only-pax1">' + num(r.price) + '<span>원</span></div><div class="hero-price only-pax2">' + num(r.price * 2) + '<span>원 (2인 추정)</span></div>';
  } else $('heroBest').innerHTML = '<div class="hero-label">아직 확인한 가격이 없습니다</div>';
  $('heroMeta').textContent = '노선: ' + D.routesAsOf;
  $('routesNote').textContent = D.routesNote;
  $('refreshInfo').textContent = P.at ? '최근 가격 조회 ' + mdw(P.at) + (P.left != null ? ' · 남은 횟수 ' + P.left + '회' : '') : '아직 자동 조회한 가격이 없습니다';
  $('refreshLink').href = D.updateUrl;

  /* ---- 유류 / 특가 / 하단 ---- */
  const F = D.fuel;
  $('fuelTab').textContent = F.tab; $('fuelTitle').textContent = F.title; $('fuelMeta').textContent = F.meta;
  $('fuelList').innerHTML = F.rows.map(r => {
    const m = n => r.usd ? 'US$' + num(n) : won(n), diff = (r.after - r.before) * 2;
    const f = n => (n > 0 ? '+' : n < 0 ? '-' : '') + m(Math.abs(n));
    return '<div class="fuel-row"><div><div class="fuel-title">' + esc(r.title) + '</div><div class="fuel-sub">' + esc(r.sub) + '</div></div>' +
      '<div class="fuel-save"><div class="fuel-num only-pax1">왕복 ' + f(diff) + '</div><div class="fuel-num only-pax2">왕복 ' + f(diff * 2) + '</div>' +
      '<div class="fuel-step">편도 ' + m(r.before) + ' → ' + m(r.after) + '</div></div></div>';
  }).join('');
  $('fuelNote').innerHTML = esc(F.note) + F.links.map(l => ' <a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + '</a>').join(' ·');
  $('promoMeta').textContent = D.promos.meta;
  $('promoList').innerHTML = D.promos.items.map(p =>
    '<a class="promo-item" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer"><div><div class="promo-name">' + esc(p.name) + '</div><div class="promo-desc">' + esc(p.desc) + '</div></div>' + glyph('chevron-right') + '</a>').join('');
  $('footLine').textContent = '운항 일정과 가격은 바뀔 수 있으니 예약 전에 확인하세요.';

  /* ---- 인원 / 찜 / 펼치기 / 탭 ---- */
  function setPax(n) {
    [1, 2].forEach(i => {
      document.body.classList.toggle('pax-' + i, i === n);
      $('pax' + i).classList.toggle('active', i === n);
      $('pax' + i).setAttribute('aria-pressed', String(i === n));
    });
    ss('jf_pax', String(n));
  }
  $('pax1').addEventListener('click', () => setPax(1));
  $('pax2').addEventListener('click', () => setPax(2));
  setPax(ss('jf_pax') === '2' ? 2 : 1);

  function paintStars() {
    document.querySelectorAll('.star-btn').forEach(btn => {
      const on = ls('jf_star_' + btn.dataset.star) === '1';
      btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on));
    });
  }
  function bind(root) {
    root.querySelectorAll('.star-btn').forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      const k = 'jf_star_' + btn.dataset.star;
      ls(k, ls(k) === '1' ? null : '1'); renderRoutes();
    }));
    root.querySelectorAll('.f-item').forEach(item => {
      const main = item.querySelector('.f-main');
      const sync = () => main.setAttribute('aria-expanded', String(item.classList.contains('open')));
      const toggle = () => { item.classList.toggle('open'); sync(); };
      sync();
      main.addEventListener('click', toggle);
      main.addEventListener('keydown', e => { if (e.target === main && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
    });
    paintStars();
  }
  bind($('topList'));
  setDates(dep, ret);

  document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
    ['routes', 'top', 'fuel', 'promo'].forEach(k => $('sec-' + k).classList.toggle('hidden', k !== btn.dataset.tab));
  }));

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
