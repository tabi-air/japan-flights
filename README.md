# 일본 직항 항공권 (인천·김포·청주)

서버 없이 동작하는 정적 웹앱(PWA)입니다. 노선, 운항 요일, 가격은 모두 `data.js`에 있습니다.

## 가격 자동 갱신
매일 08:37(KST)에 GitHub Actions가 `scripts/update-prices.mjs`를 실행해 `prices.js`를 새로 만들고 사이트를 배포합니다.
저장소 Settings → Secrets and variables → Actions에 아래 키를 넣습니다. 하나만 넣어도 됩니다.
- `TRAVELPAYOUTS_TOKEN`: 매일 조회. 다른 사람들이 최근 검색한 결과에서 뽑은 가격
- `SERPAPI_KEY`: 7일에 한 번 조회. 앞으로 75일 동안의 날짜별 3박4일 직항 구글 항공권 가격 (월 최대 215회)

키는 이 파일이나 코드에 적지 마세요.

## 고치는 방법
- **가격을 직접 적을 때**: 노선 줄에 `price`, `priceBy`, `detail`을 넣습니다. 자동 조회 가격이 있으면 그쪽이 우선입니다.
- **노선**: `routes`에 한 줄을 추가하거나 지웁니다. 새 공항이면 `airports`에도 추가합니다.
- 노선은 2027년 1월 기준입니다. 2027-03-28 하계 시즌이 시작되면 다시 확인해야 합니다.

## 노선 출처 (2027-01-01 확인)
- 대한항공·진에어·에어서울·에어부산·일본항공·전일본공수: 공항 운항 스케줄 정리본 https://github.com/jensen-yoon/winter-flight-timetable
- 에어로케이: 공식 2026 동계 스케줄 PDF. 청주~고베는 언론 보도
- 제주항공·파라타항공·트리니티항공(고베·나고야·사가·청주): 언론 보도, 공항·지자체 시간표의 검색 결과
- `al2`에 적은 항공사: https://github.com/Jonty/airline-route-data 에만 있어 추가 확인이 필요합니다.

## 배포 (GitHub Pages)
새 저장소의 `main` 브랜치에 파일을 모두(`.github` 폴더 포함) 올리고 Settings → Pages → Source에서 **GitHub Actions**를 선택합니다.
