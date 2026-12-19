# 🎮 원장 메이커 (Director Maker) — v1 프로토타입

`@ahyoung.notes` 인스타 유입·바이럴용 **무료 모바일 웹앱(PWA)** 입니다.
1인 공부방~중소형 영어학원 원장님이 **실전 미션을 '진짜' 실행하고 인증샷을 남기면** 스탯이 오르고 학원이 성장하는, 프린세스 메이커식 육성 게임입니다.

> **상태: 라이브 배포 중** — https://ahyoungkim0802-web.github.io/director-maker/ (저장소 `ahyoungkim0802-web/director-maker`, `main`·`gh-pages` 동기화)
> 로컬 실행: `cd deliverables/director-maker && python3 -m http.server 8080` → `http://localhost:8080/`

---

## 🆕 핵심 조건 — "캡처해서 올려야 포인트가 쌓이고, 이렇게 진짜 실행하게"

미션 완료 조건은 **실행 인증 캡처/사진 첨부 필수 + 한 줄 메모(선택)** 입니다.

| 단계 | 동작 |
|---|---|
| ① 미션 클릭 | 바텀시트에 미션·보상(`모집력 +10`)·인증샷 영역·메모 칸이 열림 |
| ② `<input type="file" accept="image/*">` | **캡처/사진 1장을 첨부해야만** `[실행 인증 올리고 +N 스탯 받기]` 버튼이 활성화됨. 메모만 적거나 JS로 강제 호출해도 완료 불가 (`submitMission()` → `false`) |
| ③ Canvas 압축 | 긴 변 **400px** 이하로 리사이즈 후 **JPEG(q 0.72)** dataURL로 변환 (예: 900×1200 → 300×400, 800×1600 → 400×800) |
| ④ 저장 | `localStorage["director-maker.v1"]` 의 `gallery` 에 날짜·미션명·스탯·메모·이미지·크기와 함께 저장 (최근 24컷 유지, 용량 초과 시 오래된 컷부터 자동 정리) |
| ⑤ 실행 인증 갤러리 | 메인 화면 **실행 인증 갤러리**에 썸네일·날짜·미션명 카드로 표시. 누르면 라이트박스로 큰 이미지 + 메모 + 스탯 + 촬영 시각 확인, 삭제 가능 |
| ⑥ 하루 제한 | **각 미션 하루 1회 + 하루 최대 5미션**. 5개를 채우면 나머지는 `내일` 잠금 + "오늘의 5미션 완료!" 배너 |
| ⑦ 흔적 | 오늘 완료한 미션 카드에 인증샷 썸네일·한 줄 메모·완료 시각이 남고, 성적표 카드 하단에도 최근 인증샷 4컷이 박힘 |

- 모바일에서는 탭 → 카메라/사진 보관함 선택, 데스크톱에서는 **드래그&드롭 · Ctrl+V 붙여넣기**도 지원.
- 15MB 초과·이미지가 아닌 파일은 에러 메시지로 안내.
- 아무것도 서버로 보내지 않습니다(전부 이 기기의 localStorage).

---

## 🎯 게임 구조

### 1) 5단계 성장 (도트 픽셀 아트 하늘섬)

시작 시 **학원 이름 / 원장님 호칭** 입력 (기본값 `나의 첫 학원 · 김원장`).

| 레벨 | 단계 | 재원 | 다음 승급 조건 | 하늘섬 도트 픽셀 아트 (`assets/lvN.png`) |
|---|---|---|---|---|
| Lv.1 | 1인 공부방 | 5명 | 모집력 20 · 관리력 20 | 하늘에 떠 있는 작은 잔디 섬 위의 아담한 1인 공부방 오두막 — 책상·스탠드 불빛·화분·앞치마 원장님 |
| Lv.2 | 동네 소수정예 | 30명 | 모집력 45 · 관리력 40 · 수익력 30 | 넓어진 하늘섬 위 어닝(차양) 달린 동네 학원, 큰 나무·미니 꽃밭·학생 3명 |
| Lv.3 | 대기자 생기는 학원 | 60명 | 모집력 65 · 관리력 65 · 수익력 55 · 멘탈 50 | 2층 벽돌 영어학원, 종탑·깃발·불 켜진 창문, 입구에서 기다리는 학생들 |
| Lv.4 | 2관 확장 원장 | 100명 | 모집력 85 · 관리력 85 · 수익력 85 · 멘탈 80 | 3층 본관 + 별관을 하늘 복도 다리로 연결한 확장 캠퍼스, 분수대·정원·많은 학생들 |
| Lv.5 | 월 5천 전설의 원장 | 150명 | — (최종) | 금빛 돔 본사 타워 + 트로피·분수·폭포·꽃길·색종이와 축하 반짝임의 거대한 하늘섬 |

- **성장 청사진(도트 픽셀 아트 하늘섬)** — 코드로 건물/사람을 그리지 않고, `images` 명령으로 만든 **고퀄리티 아기자기 도트 픽셀 아트 5장**(`assets/lv1.png` ~ `lv5.png`, 1280×800, 파스텔 하늘+구름+하늘섬, 글자·워터마크 없음)을 그대로 씁니다. 렌더 엔진은 `blueprint.js`(`window.DMBlueprint`) 하나로 메인 스테이지(1080×660)·5단계 오버뷰·성적표 카드·광고 소재가 공용으로 씁니다.
  - 레벨마다 **섬의 크기·건물 층수·학생 수·소품·분위기**가 확실히 커집니다: Lv.1 작은 오두막 섬 → Lv.2 1층 동네 학원 → Lv.3 2층 벽돌 학원 → Lv.4 3층 본관+별관 다리 캠퍼스 → Lv.5 금빛 돔 본사 타워와 축하 분위기의 거대한 섬.
  - 메인 스테이지는 하늘섬이 **천천히 둥둥 떠오르고**(cover-fit + 살짝 줌 1.045로 가장자리 노출 방지), 반짝 가루·Lv.5 색종이가 천천히 움직입니다(`prefers-reduced-motion` 존중).
  - 스테이지 상단 `📐 성장 청사진` 토글(`#bpToggle`): 캔버스가 **Lv.1→Lv.5 5단계 성장 로드맵**(`DMBlueprint.drawOverview`)으로 전환 — 하늘섬 5장이 그대로 한 화면에 갈수록 커지며 오른쪽 위로 계단처럼 나열(파스텔 하늘 배경 + 점선 성장 길 + 현재 레벨 골드 프레임·`지금` 태그 + Lv 배지·단계명·재원 수).
  - 히어로 카드 하단 **5단계 로드맵 바**(`#bpStages`): 레벨별 `assets/lvN.png` 썸네일 5장(지금/완료 배지). 썸네일을 누르면 그 레벨을 메인 스테이지에 **미리보기**(`#bpPreviewBar` → `내 학원 보기`), 내 레벨 칩·스탯은 실제 상태 그대로 유지.
  - 성적표 카드(`renderCard()`, 1080×1350)의 씬 영역에도 해당 레벨의 하늘섬 이미지를 `ctx.drawImage`(cover-fit, 라운드 크롭)로 합성합니다.
- 레벨업 시 `Lv.N` 레벨업 모달 + 색종이, 새로 해금된 미션 안내.

### 2) 4대 핵심 스탯 & 승급전

- 👥 **모집력** (홍보·상담) · 📚 **관리력** (수업·숙제·알림장) · 💰 **수익력** (단가·재원율·추가수익) · 🧠 **멘탈** (체력·루틴·번아웃 방어) — 스탯별 픽셀 SVG 아이콘·컬러.
- 스탯은 0~100. 승급 조건을 모두 채우면 **승급전 카드**가 금테로 빛나고 `승급전 치르기` 버튼이 열립니다.
- 승급전 모달에서 **승급 각오 한 줄(5자 이상)** 을 적어야 `승급하기` 활성화 → 레벨업.
- 스탯별 오늘의 미션 (Lv.1 14개 → Lv.2 15개 → Lv.3 20개):

| 스탯 | 미션 (보상) |
|---|---|
| 모집력 | 당근·인스타 소식 1개 발행(+10) · 신규 상담 학부모 연락(+12) · 간판·전단지 점검(+8) · [Lv.2] 한 줄 무기 프로필(+9) · [Lv.3] 지인 원장 공동 이벤트(+10) |
| 관리력 | 수업 후 학부모 피드백 1건(+10) · 내일 교재·준비물 세팅(+8) · 숙제 미제출 학생 챙기기(+9) · 알림장·결석·투약 정리(+8) · [Lv.3] 수업 복기(+10) |
| 수익력 | 원비 입금·미수금 정리(+10) · 퇴원 방어 안부 연락(+11) · [Lv.2] 추가 수강·특강 제안(+9) · 지출 줄일 항목(+8) · [Lv.3] 단가 구조 점검(+10) |
| 멘탈 | 30분 산책·운동(+10) · 잘한 일 3가지(+8) · 알림 끄고 1시간 쉬기(+9) · 내일 중요한 일 1개(+8) · [Lv.3] 안 해도 되는 일 버리기(+9) |

- 첫날 5미션(모집 2 + 관리 3)으로 이론상 **Lv.2 승급까지 도달** 가능 → 약 7~10일이면 Lv.5 전설.
- 미션 탭 필터: 전체 / 모집력 / 관리력 / 수익력 / 멘탈.

### 3) 돌발 이벤트 10종 + 스탯 트리거(번아웃)

- 미션을 **2~3회 완료할 때마다**(랜덤 2 또는 3) 돌발 이벤트 팝업. 최근 3개는 연속으로 안 나오고, 레벨 조건(`minLv`)이 있습니다.
- 선택지 A/B에 **스탯 변화량을 미리 표시**하고, 선택 후 결과 문구 + 델타 칩 표시.
- 목록: ①옆 건물 3층 대형 어학원 입주(전단지 500장: 모집+5/멘탈−5 vs 간담회: 모집+10/관리+5) ②학부모 단체 카톡 "설명회 해주세요" ③퇴원 위기 "엄마가 다른 학원 보래요" ④새벽 1시 학부모 카톡 ⑤방학 특강 제안서 ⑥교재 3상자 15% 할인 ⑦오늘 목소리가 안 나와요 ⑧[Lv.2] 경쟁 학원 '3개월 무료' 전단지 ⑨[Lv.2] "원비가 좀 부담스러워요" ⑩[Lv.3] 대기자 명단에 없던 이름
- **스탯 트리거**: 이벤트로 멘탈이 5 이하로 떨어지면 *번아웃 경고* 이벤트가 자동으로 이어서 등장.

### 4) 인스타 공유용 '원장 성적표 카드' (1080×1350 PNG)

- 버튼 한 번(`성적표` · `성적표 카드 굽기` · 레벨업 모달)으로 Canvas에 카드를 그립니다.
- 구성: `DIRECTOR MAKER · 원장 성적표` 상단 밴드 + 날짜 · `Lv.N`·단계명·재원 수·인증 컷·연속 일·별 5개 · **도트 씬** + 학원명·원장명 플레이트 · **칭호 리본** · **4축 레이더 차트** + **4대 스탯 바** · 최근 **실행 인증 썸네일 4컷** + "실행 인증 N컷" · 하단 **`@ahyoung.notes`** 워터마크.
- 칭호 규칙: `[단계 수식어] [최고 스탯 별명] 원장` — 예) `동네 1티어 멘탈갑 원장`, `대기줄 세우는 관리천재 원장`, `월 5천 전설 수익 장인 원장`, 균형형은 `올라운더 원장`, 아직 스탯이 낮으면 `새싹 원장`.
- `이미지 저장 (PNG)` → `별빛영어학원_원장성적표.png` 다운로드. `navigator.canShare({files})` 지원 기기(모바일)에서는 `인스타그램으로 공유` 버튼 표시.
- 샘플: `screenshots/sample-card-lv2.png`, `screenshots/sample-card-lv5.png`

### 5) 원장 치트키 (수익화 연결)

상단 `치트키` 버튼 · 하단 바 · 본문 "원장 치트키" 카드에서 바텀시트가 열립니다.

| 치트키 | 카피 | 링크 |
|---|---|---|
| **몬스터월드** (관리력·퇴원방어 치트키) | 수업 포인트·랭킹·리워드로 숙제·수업 참여를 게임처럼, 퇴원 방어까지 | `https://classpoint.co.kr` (무료로 써보기) · `https://litt.ly/eplenglish/sale/WdJa7ld` (오픈특가 보기) |
| **내신 변형문제 빌더** (수업준비 치트키) | 중등 내신 변형문제를 3분 만에 뽑는 수업준비 치트키 | `https://litt.ly/eplenglish` (자료실 가기) |

> "치트키는 현실 미션을 돕는 추천 도구예요. 게임 스탯은 오늘도 인증샷을 올려야만 올라요!" — 게임 규칙(인증샷 필수)과 자연스럽게 이어지도록 배치.

### 6) PWA · 디자인

- `manifest.webmanifest` + `sw.js`(**캐시 `director-maker-v3`**, `blueprint.js` · `assets/lv1.png~lv5.png` 포함 · 문서는 네트워크 우선·에셋은 캐시 우선) → 홈 화면 추가·오프라인 동작. 아이콘 5종(192/512/maskable/180/32)은 크라운 픽셀 아트.
- **Galmuri11** 픽셀 폰트를 이 앱에 쓰인 글자만 남겨 서브셋(약 19KB, `fonts/Galmuri11-subset.woff`, OFL), 본문은 **Gowun Dodum**(Google Fonts, 실패 시 시스템 폰트 폴백).
- 팔레트: 아이보리/크림 바탕 + 짙은 네이비(`#22304F`) + 포인트 4색(코랄 `#D96C4D` · 블루 `#4A7BB0` · 골드 `#C8942B` · 그린 `#4E8A6C`)의 앱 UI 위에, 스테이지·썸네일·성적표 카드 속 하늘섬은 **파스텔 하늘(`#CDEBF7`)·크림 + 초록 잔디·붉은 벽돌·금빛 돔**의 아기자기 도트 픽셀 아트. 도트점 배경, 2px 네이비 테두리 카드.
- 픽셀 폰트 **Galmuri11** 서브셋(약 19KB)은 `tests/subset_font.py`로 index.html·blueprint.js·ad-assets 글자를 모아 재생성합니다.
- 모바일 390px 단일 컬럼(하단 고정 바: `치트키` / `성적표 카드 굽기`), 960px 이상 2단 그리드(좌: 히어로·스탯·승급전 / 우: 미션·갤러리·치트키).

---

## 💾 저장 구조 (`localStorage["director-maker.v1"]`)

```json
{
  "v": 1, "academy": "별빛 영어학원", "director": "김원장", "onboarded": true, "level": 2,
  "stats": {"recruit": 37, "manage": 32, "money": 6, "mental": 0},
  "done": {"2026-12-19": {"r1": {"memo": "겨울 특강 소식 인스타에 올림", "at": 1797672891000, "gid": "g..."}}},
  "totalDone": 5, "streak": {"last": "2026-12-19", "count": 1},
  "evCount": 1, "nextEventAt": 3, "recentEvents": ["e5", "e6"],
  "pendingBurnout": false,
  "gallery": [{"id": "g...", "ts": 1797672891000, "date": "2026-12-19", "missionId": "r1",
               "stat": "recruit", "title": "당근·인스타 소식 1개 발행하기", "pts": 10,
               "memo": "...", "img": "data:image/jpeg;base64,...", "w": 300, "h": 400}],
  "promotedLog": [{"from": 1, "to": 2, "at": 1797672900000, "memo": "이번 달 30명 채운다!"}],
  "createdAt": 1797672570000
}
```

- 날짜 키는 기기 로컬 날짜(`YYYY-MM-DD`) 기준 → 자정이 지나면 미션·5회 제한이 자동 리셋.
- 갤러리는 최근 24컷만 유지. 저장 실패(QuotaExceeded) 시 오래된 인증샷부터 비우고 재시도.
- 테스트용 훅: `window.__dm` (`state()`, `submitMission()`, `openEvent(id)`, `openCard()` 등 — 읽기/디버그용).

---

## 📁 파일 구성

```
deliverables/director-maker/
├── index.html                 앱 전체 (HTML+CSS+JS 인라인, 서버 불필요)
├── blueprint.js               🆕 성장 청사진(도트 픽셀 아트 하늘섬) 렌더 엔진 (스테이지 · 5단계 로드맵 오버뷰)
├── assets/lv1.png ~ lv5.png   🆕 하늘섬 도트 픽셀 아트 5장 (1280×800 · images 생성 · 글자/워터마크 없음)
├── manifest.webmanifest       PWA 매니페스트
├── sw.js                      서비스 워커 (캐시 director-maker-v3 · 하늘섬 5장 포함)
├── ad-assets/                 🆕 광고 소재 (핀터 감성 + 도트 픽셀 톤)
│   ├── ad-blueprint-growth.png   피드/스토리용 세로 5단계 성장 포스터 1080×1350
│   ├── ad-blueprint-reels.mp4    릴스용 10초 루프 영상 1080×1920 (30fps · H.264)
│   ├── poster.html / render_poster.py
│   └── reels.html  / render_reels.py   (renderFrame(ms) → 300프레임 → ffmpeg)
├── fonts/Galmuri11-subset.woff  Galmuri11 픽셀 폰트 서브셋 (약 19KB · OFL)
├── icon-192.png / icon-512.png / icon-maskable-512.png / apple-touch-icon.png / icon-32.png
├── og-image.png               링크 공유 썸네일 1200×630 (별빛 영어학원 Lv.4 하늘섬)
├── README.md
├── screenshots/               검수 스크린샷 + 샘플 성적표 카드 2장 + 하늘섬 스테이지/오버뷰 원본 컷 (아래 목록)
└── tests/
    ├── e2e_test.py            Playwright E2E (모바일 390×844 + 데스크톱 1440×900)
    ├── e2e-report.json        최종 실행 결과 92/92 PASS
    ├── build_og.py            og-image.png 재생성 스크립트 (Lv.4 하늘섬)
    ├── make_blueprint_shots.py  Lv.1~Lv.5 스테이지 · 오버뷰 원본 컷 생성
    ├── subset_font.py         Galmuri11 서브셋 재생성
    └── fixtures/              더미 인증샷 6종 (인스타 소식·상담·피드백·교재·숙제·산책)
```

### 스크린샷 (`screenshots/`)

| 파일 | 내용 |
|---|---|
| `mobile-01-onboarding.png` | 첫 방문 — 학원명/원장 호칭 입력 |
| `mobile-02-main-lv1.png` / `mobile-02b-main-lv1-full.png` | 메인 Lv.1 (뷰포트 / 전체 스크롤) |
| `mobile-03-missions.png` | 오늘의 실전 미션 목록·탭 |
| `mobile-04-mission-modal-empty.png` | **미션 모달 — 인증샷 없음: 버튼 비활성** |
| `mobile-05-mission-modal-photo.png` | **미션 모달 — 인증샷 첨부 후 버튼 활성화** |
| `mobile-06-mission-done.png` | 첫 미션 완료 — 스탯 +10·썸네일·갤러리 반영 |
| `mobile-07-event.png` / `mobile-08-event-result.png` | 돌발 이벤트 팝업 / 선택 결과 |
| `mobile-09-daily-cap.png` | 하루 5미션 완료 — 남은 미션 `내일` 잠금 |
| `mobile-10-promo-ready.png` | 승급 조건 달성 — 승급전 카드 금테·버튼 활성 |
| `mobile-11-promo-modal.png` | 승급전 — 각오 한 줄 입력 |
| `mobile-12-levelup.png` / `mobile-12b-main-lv2.png` | Lv.2 레벨업 모달 / Lv.2 메인 |
| `mobile-13-card-modal.png` | 원장 성적표 카드 미리보기 (1080×1350) |
| `mobile-14-cheatsheet.png` | 원장 치트키 시트 (몬스터월드·내신 변형문제 빌더) |
| `mobile-15-gallery.png` / `mobile-16-gallery-lightbox.png` | 실행 인증 갤러리 / 라이트박스 |
| `desktop-01-main.png` / `desktop-02-mission-modal.png` / `desktop-03-card.png` / `desktop-04-cheatsheet.png` / `desktop-05-legend.png` | 데스크톱 1440×900 (2단, 미션 모달, 카드, 치트키, Lv.5 전설) |
| `sample-card-lv2.png` / `sample-card-lv5.png` | 1080×1350 성적표 카드 원본 PNG (하늘섬 도트 픽셀 아트 포함) |
| `mobile-17-blueprint-overview.png` / `mobile-18-blueprint-preview-lv5.png` | 5단계 성장 로드맵 오버뷰 토글 / 로드맵 Lv.5 미리보기 |
| `desktop-06-blueprint-overview.png` | 데스크톱 Lv.5 5단계 성장 로드맵 오버뷰 |
| `blueprint-lv1.png` ~ `blueprint-lv5.png` | 하늘섬 스테이지 원본 1080×660 (레벨별 성장 비교) |
| `blueprint-overview-lv1.png` / `blueprint-overview-lv5.png` | 5단계 성장 로드맵 오버뷰 원본 1080×660 |

---

## ✅ 검증 결과 (Playwright E2E · 92/92 PASS, 콘솔 에러 0)

실행: `LD_LIBRARY_PATH=/workspace/.libs/chromium-libs:$LD_LIBRARY_PATH python3 tests/e2e_test.py`

- **모바일 390×844 (iPhone UA, DPR 3)**: 온보딩 → 메인 → 미션 → 이벤트 → 하루 5회 제한 → 승급 → 카드 → 치트키 → 갤러리 → 새로고침 유지
  - ✔ 인증샷 첨부 전 완료 버튼 비활성 · **메모만 입력해도 비활성** · JS 강제 호출도 `false` · 스탯/갤러리 변화 0
  - ✔ 더미 캡처 첨부 → `data:image/jpeg` 300×400(긴 변 400) 압축 확인 → 버튼 활성화 → 완료 → **모집력 +10**
  - ✔ 메모 없이 인증샷만으로 완료 가능(메모는 선택), 갤러리 1건 저장, 카운터·스탯 타일 갱신
  - ✔ 돌발 이벤트가 미션 2회째에 등장(선택지 2개, 선택 → 스탯 반영·결과 델타), 5회 중 두 번 등장
  - ✔ 5미션 후 카운터 `5/5`, 배너, 남은 미션 9개 `disabled`, 잠긴 미션 클릭 무반응
  - ✔ 미션 5회(모집 2·관리 3)로 모집력·관리력 조건 충족 → 승급전 → 각오 5자↑ → **Lv.2 동네 소수정예** → 새 미션 2개 해금 안내
  - ✔ 캔버스 1080×1350 · 비-blank(색상 86종, dataURL 173KB) · PNG 다운로드 `별빛영어학원_원장성적표.png` (130KB)
  - ✔ 치트키 링크 3개(`https://classpoint.co.kr/`, `https://litt.ly/eplenglish/sale/WdJa7ld`, `https://litt.ly/eplenglish`) `target=_blank`
  - ✔ 갤러리 5건: 날짜 `12.19 18:34`·미션명 표시, 라이트박스 JPEG·제목·시각·메모·삭제 버튼
  - ✔ 새로고침 후 레벨·스탯·갤러리 5건 유지, 온보딩 재출현 없음
  - ✔ 가로 스크롤 0 (`scrollWidth == innerWidth == 390`, 메인·새로고침·최하단 스크롤)
- **데스크톱 1440×900**: 2단 그리드(좌 430 / 우 568), 하단 바 숨김, 미션 모달·완료(+10), 카드, 치트키, 가로 스크롤 0
  - ✔ Lv.4 시드 → 승급전 → **Lv.5 월 5천 전설의 원장** → 칭호 `월 5천 전설 올라운더 원장`
  - ✔ 스탯 트리거: 멘탈 8에서 `전단지 500장`(멘탈 −5) 선택 → 멘탈 3 → `pendingBurnout` → **번아웃 경고 이벤트 자동 등장**
- **성장 청사진(도트 픽셀 아트 하늘섬) 검증**
  - ✔ 스테이지 캔버스 픽셀: 밝은 파스텔 하늘 배경(밝은 픽셀 40%↑ · 네이비 30%↓) · 초록 잔디 하늘섬 5%↑
  - ✔ 로드맵 5단계 썸네일 5장 모두 `./assets/lv1~lv5.png` 이미지 로드 · 현재 레벨(Lv.2) 표시
  - ✔ `성장 청사진` 토글 → 5단계 성장 로드맵 오버뷰로 전환(캔버스 dataURL 변경) → 다시 끄기
  - ✔ 로드맵 Lv.5 클릭 → 미리보기 상태(`preview=5`) · 안내 바 표시 · 내 레벨 칩(Lv.2) 유지 → `내 학원 보기`로 복귀
  - ✔ 성적표 카드(1080×1350)에 Lv.5 하늘섬 합성 확인
  - ✔ 서비스 워커 캐시 `director-maker-v3` · `blueprint.js` · `assets/lv1.png~lv5.png` 포함
- **콘솔 에러 0 · pageerror 0** (모바일·데스크톱 전체)

> 참고: 원 브리프의 "한 줄 메모 5자 이상 필수"는 사용자 피드백("캡처해서 올려야 포인트 쌓이고 진짜 실행하게")에 따라 **인증샷 필수 + 메모 선택**으로 바뀌었습니다. 승급전 각오 한 줄(5자↑)은 그대로 필수입니다.

---

## 🔧 문구·수치 바꾸는 곳 (`index.html`)

| 무엇 | 위치 |
|---|---|
| 4대 스탯 이름·색·별명 | `const STAT = {...}` |
| 5단계 이름·재원 수·승급 조건·태그라인 | `const LEVELS = [...]` (`nextReq`) |
| 미션 제목·보상·해금 레벨·메모 placeholder | `const MISSIONS = [...]` (`pts`, `minLv`, `hint`) |
| 돌발 이벤트·선택지·델타·결과 문구 | `const EVENTS = [...]`, `BURNOUT_EVENT` |
| 하루 미션 수·갤러리 보관 수·스탯 상한·저장 키 | `DAILY_MAX`, `GALLERY_MAX`, `MAX_STAT`, `STORE_KEY` |
| 인증샷 압축 크기·품질 | `fileToJpeg()` 의 `MAXSIDE = 400`, `toDataURL("image/jpeg", 0.72)` |
| 칭호 규칙 | `getTitle()` |
| 성적표 카드 레이아웃·문구 | `renderCard()` |
| 치트키 링크 | `#cheatBack` 섹션의 `<a href>` |
| 하늘섬 그림(레벨별) | `assets/lv1.png ~ lv5.png` (1280×800) — 교체 시 같은 파일명으로 덮어쓰고 `sw.js` 캐시 버전을 올리세요 |
| 스테이지 연출(둥둥·반짝임·색종이)·오버뷰 레이아웃 | `blueprint.js` 의 `drawScene()` · `drawMotes()` · `drawConfetti()` · `drawOverview()` · `STAGE_TILES` |
| 로드맵 짧은 이름 | `index.html` 의 `const BP_SHORT = [...]` |
| 색·폰트 | `:root` CSS 변수 |

---

## 🚀 배포 · 광고 소재 다시 굽기

- **배포**: `sh /workspace/deploy/director-maker-push.sh` → `/workspace/deploy/director-maker`를 `main`·`gh-pages`에 함께 푸시하고 라이브 HTTP 200까지 대기. 라이브 검증은 `python3 /workspace/deploy/director-maker-verify.py`.
- **포스터 다시 굽기**: `LD_LIBRARY_PATH=/workspace/.libs/chromium-libs:$LD_LIBRARY_PATH python3 ad-assets/render_poster.py` → `ad-assets/ad-blueprint-growth.png`
- **릴스 다시 굽기**: `... python3 ad-assets/render_reels.py` (300프레임 → `ad-assets/ad-blueprint-reels.mp4`, 10초 루프 · 30fps · 1080×1920). 스틸 확인은 `--preview 700,1900,6400,7600,9200`.
- **폰트 서브셋**: 광고·앱 문구를 바꾼 뒤 `python3 tests/subset_font.py`로 Galmuri11 서브셋을 다시 만듭니다.
- (제안) 인스타 릴스용 15초 데모: 미션 클릭 → 캡처 첨부 → +10 → 돌발 이벤트 → 성적표 카드 저장.
