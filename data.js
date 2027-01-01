/* 일본 직항 노선 데이터 — 이 파일만 고치면 화면이 자동으로 바뀝니다.
 *
 * routes 한 줄 = 노선 하나
 *   o/d     : 출발/도착 공항 코드
 *   al      : 공항·항공사 시간표나 공식 발표·보도로 1월 운항을 확인한 항공사
 *   al2     : 공개 노선 데이터셋에만 있는 항공사 (예약처에서 한 번 더 확인)
 *   days    : 매일 뜨지 않는 노선의 운항 요일. 없으면 매일, '?'는 요일 미확인
 *   note    : 참고 메모
 *   noPrice : 구글 항공권에 가격이 없는 노선 (자동 조회에서 뺌)
 *   price   : 성인 1인 왕복 총액(원). 확인했을 때만 적기. TOP 5 순위는 자동 계산
 *   priceBy : 그 가격의 항공사,  detail: 시간 등 설명,  bag: 위탁수하물(확인했을 때만)
 *   depart/ret : 가격을 확인한 날짜가 아래 기본 날짜와 다를 때만 적기
 */
window.FLIGHT_DATA = {
  depart: '2027-01-19',
  ret: '2027-01-22',
  checkedAt: '2027-01-01 12시대 KST',
  source: '구글 플라이트 화면 (성인 1인)',
  routesAsOf: '2027년 1월 운항 기준 · 2027-01-01 확인',
  routesNote: '정기편과 요일이 고정된 겨울 운항편입니다. 여행사 전세기(인천~도쿠시마, 인천~야마구치우베)와 1월에 쉬는 노선(청주~이바라키, 이스타항공 인천~도쿠시마)은 뺐습니다.',

  updateUrl: 'https://github.com/tabi-air/japan-flights/actions/workflows/update.yml',
  origins: { ICN: '인천', GMP: '김포', CJJ: '청주' },
  regions: ['간토', '간사이', '주부', '규슈', '오키나와', '홋카이도', '도호쿠', '주고쿠·시코쿠'],
  // 공항: [이름, 지역, 트립닷컴 도시 코드]
  airports: {
    NRT: ['도쿄(나리타)', '간토', 'tyo'], HND: ['도쿄(하네다)', '간토', 'tyo'],
    KIX: ['오사카', '간사이', 'osa'], UKB: ['고베', '간사이', 'ukb'],
    NGO: ['나고야', '주부', 'ngo'], FSZ: ['시즈오카', '주부', 'fsz'], KMQ: ['고마쓰', '주부', 'kmq'], KIJ: ['니가타', '주부', 'kij'],
    FUK: ['후쿠오카', '규슈', 'fuk'], KKJ: ['기타큐슈', '규슈', 'kkj'], HSG: ['사가', '규슈', 'hsg'], NGS: ['나가사키', '규슈', 'ngs'],
    KMJ: ['구마모토', '규슈', 'kmj'], OIT: ['오이타', '규슈', 'oit'], KMI: ['미야자키', '규슈', 'kmi'], KOJ: ['가고시마', '규슈', 'koj'],
    OKA: ['오키나와', '오키나와', 'oka'], ISG: ['이시가키', '오키나와', 'isg'], SHI: ['미야코(시모지시마)', '오키나와', 'mmy'],
    CTS: ['삿포로', '홋카이도', 'spk'], HKD: ['하코다테', '홋카이도', 'hkd'], OBO: ['오비히로', '홋카이도', 'obo'],
    AOJ: ['아오모리', '도호쿠', 'aoj'], SDJ: ['센다이', '도호쿠', 'sdj'],
    HIJ: ['히로시마', '주고쿠·시코쿠', 'hij'], OKJ: ['오카야마', '주고쿠·시코쿠', 'okj'], YGJ: ['요나고', '주고쿠·시코쿠', 'ygj'],
    TAK: ['다카마쓰', '주고쿠·시코쿠', 'tak'], MYJ: ['마쓰야마', '주고쿠·시코쿠', 'myj']
  },

  routes: [
    /* 인천 */
    { o: 'ICN', d: 'NRT', al: ['대한항공', '진에어', '에어서울', '에어부산', '제주항공', '파라타항공'], al2: ['트리니티항공', '이스타항공', '에어프레미아', '집에어', '피치항공', '에티오피아항공'] },
    { o: 'ICN', d: 'HND', al: ['대한항공'], al2: ['피치항공'] },
    { o: 'ICN', d: 'KIX', al: ['대한항공', '진에어', '에어서울', '에어부산', '제주항공', '파라타항공'], al2: ['트리니티항공', '이스타항공', '피치항공'],
      price: 310200, priceBy: '진에어', detail: '가는 편 20:40→22:25 (1시간 45분). 검색 화면 맨 위에 나온 운임이라 더 싼 편이 있을 수 있습니다. 오는 편 시간과 수하물은 예약처에서 확인하세요.' },
    { o: 'ICN', d: 'UKB', al: ['대한항공', '진에어', '제주항공', '트리니티항공'] },
    { o: 'ICN', d: 'NGO', al: ['대한항공', '진에어', '제주항공', '트리니티항공'] },
    { o: 'ICN', d: 'FSZ', al: ['제주항공'], days: '?' },
    { o: 'ICN', d: 'KMQ', al: ['대한항공'] },
    { o: 'ICN', d: 'KIJ', al: ['대한항공'] },
    { o: 'ICN', d: 'FUK', al: ['대한항공', '진에어', '에어서울', '에어부산', '제주항공'], al2: ['트리니티항공', '이스타항공'],
      price: 346100, priceBy: '진에어', detail: '가는 편 17:55→19:30 (1시간 35분). 다음 운임: 트리니티항공 18:05 347,900원 · 제주항공 15:20 349,500원 · 에어서울 14:25 354,600원. 오는 편 시간과 수하물은 예약처에서 확인하세요.' },
    { o: 'ICN', d: 'KKJ', al: ['진에어'] },
    { o: 'ICN', d: 'HSG', al: ['트리니티항공'], days: '월수금일' },
    { o: 'ICN', d: 'NGS', al: ['대한항공'], days: '월화목토' },
    { o: 'ICN', d: 'KMJ', al: ['대한항공'], al2: ['트리니티항공'] },
    { o: 'ICN', d: 'OIT', al: ['대한항공', '제주항공'], note: '대한항공은 월·수·금·일 운항. 제주항공 요일은 예약처에서 확인하세요.' },
    { o: 'ICN', d: 'KMI', al: ['대한항공'] },
    { o: 'ICN', d: 'KOJ', al: ['대한항공', '제주항공'], al2: ['이스타항공'] },
    { o: 'ICN', d: 'OKA', al: ['대한항공', '진에어', '제주항공'], al2: ['트리니티항공', '이스타항공'],
      price: 442100, priceBy: '진에어', detail: '가는 편 09:20→11:40 (2시간 20분). 오는 편 시간과 수하물은 예약처에서 확인하세요.' },
    { o: 'ICN', d: 'ISG', al: ['진에어'], note: '1월 초 일부 날짜(1/2, 1/4)는 쉽니다.' },
    { o: 'ICN', d: 'SHI', al: ['진에어'], note: '1/3은 쉽니다.' },
    { o: 'ICN', d: 'CTS', al: ['대한항공', '진에어', '제주항공', '파라타항공'], al2: ['트리니티항공', '이스타항공'] },
    { o: 'ICN', d: 'HKD', al: ['제주항공'], days: '?' },
    { o: 'ICN', d: 'AOJ', al: ['대한항공'], days: '화목금토일' },
    { o: 'ICN', d: 'SDJ', al: ['대한항공', '제주항공'], note: '제주항공은 1/8부터 수·금·일 운항.' },
    { o: 'ICN', d: 'HIJ', al: ['대한항공', '제주항공'] },
    { o: 'ICN', d: 'OKJ', al: ['대한항공'], days: '화수목토' },
    { o: 'ICN', d: 'YGJ', al: ['에어서울'] },
    { o: 'ICN', d: 'TAK', al: ['진에어', '에어서울'] },
    { o: 'ICN', d: 'MYJ', al: ['제주항공'], days: '?' },
    /* 김포 */
    { o: 'GMP', d: 'HND', al: ['대한항공', '일본항공', '전일본공수'] },
    { o: 'GMP', d: 'KIX', al: ['대한항공', '제주항공', '피치항공'] },
    { o: 'GMP', d: 'NGO', al: [], al2: ['피치항공'], days: '?' },
    /* 청주 */
    { o: 'CJJ', d: 'NRT', al: ['에어로케이'], noPrice: true },
    { o: 'CJJ', d: 'KIX', al: ['에어로케이', '트리니티항공'] },
    { o: 'CJJ', d: 'UKB', al: ['에어로케이'], days: '화목토일', noPrice: true },
    { o: 'CJJ', d: 'NGO', al: ['에어로케이'], noPrice: true },
    { o: 'CJJ', d: 'FUK', al: ['에어로케이', '트리니티항공'] },
    { o: 'CJJ', d: 'KKJ', al: ['에어로케이'], noPrice: true },
    { o: 'CJJ', d: 'KMJ', al: ['에어로케이'], days: '월수금', noPrice: true },
    { o: 'CJJ', d: 'OKA', al: ['에어로케이'], noPrice: true },
    { o: 'CJJ', d: 'CTS', al: ['에어로케이'], noPrice: true },
    { o: 'CJJ', d: 'OBO', al: ['에어로케이'], days: '월수금일', note: '1/1~3/1 운항.', noPrice: true },
    { o: 'CJJ', d: 'HIJ', al: ['에어로케이'], days: '월화목금토일', noPrice: true },
    { o: 'CJJ', d: 'MYJ', al: ['에어로케이'], days: '화목토', note: '1/2 신규 취항.', noPrice: true }
  ],

  fuel: {
    tab: '1월 유류 인하',
    title: '1월 유류할증료 인하',
    meta: '발권일 1/1~1/31',
    // before/after: 편도 금액, usd: true 면 달러. 왕복 절감액은 자동 계산
    rows: [
      { title: '대한항공 · 단거리 (~499mi)', sub: '후쿠오카·미야자키 등', before: 50800, after: 34600 },
      { title: '대한항공 · 중거리 (500~999mi)', sub: '도쿄·오사카·나고야·삿포로·오키나와 등', before: 69500, after: 46600 },
      { title: '제주항공 · 후쿠오카', sub: '인천 출발', before: 40, after: 27, usd: true },
      { title: '제주항공 · 그 외 주요 도시', sub: '도쿄·오사카·나고야·삿포로·오키나와', before: 51, after: 34, usd: true }
    ],
    note: '탑승일이 아니라 발권일 기준입니다.',
    links: [
      { label: '대한항공 공지', url: 'https://www.koreanair.com/contents/footer/customer-support/notice/2027/2701-infuel' },
      { label: '제주항공 공지', url: 'https://www.jejuair.net/ko/customerServiceCenter/noticeDetail.do?billboardNo=0000000909&pageNum=1' }
    ]
  },
  promos: {
    meta: '2027-01-01 확인',
    items: [
      { name: '트립닷컴 겨울 프로모션', desc: '~1/24 진행 · 탑승 ~8/31 · 회원 전용, 원화 결제, 선착순 · 일본 노선 적용 여부는 페이지에서 확인', url: 'https://kr.trip.com/sale/w/thatmjkjur01u3bj/2026-winterbranding.html' },
      { name: '에어로케이', desc: '청주 출발 노선 특가 직접 확인', url: 'https://www.aerok.com/' },
      { name: '제주항공', desc: '공식 사이트에서 진행 중인 특가 직접 확인', url: 'https://www.jejuair.net/' },
      { name: '땡처리닷컴', desc: '출발 임박 항공권 · 에어텔 직접 확인', url: 'https://www.ttang.com/' },
      { name: '네이버 항공권', desc: "날짜별 가격 그래프 · 카드 혜택 제외는 '모든 결제수단' 선택", url: 'https://flight.naver.com/' }
    ]
  }
};
