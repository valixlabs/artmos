# 오프라인 클럽

앱 맨 아래 '클럽' 탭(`club.html`, 모든 작가)과 작가 페이지의 '클럽' 탭. 화면 `js/club.js`·`js/clubs.js`, 내용 `data/clubs.json`, 서버 `docs/club/schema.sql`. 지금은 결제 없이 신청(대기 명단)만 받아요.

## 처음 한 번
1. Supabase → SQL Editor에 `schema.sql` 전체를 붙여 넣고 Run. (그 전에는 신청 버튼이 '신청은 곧 열려요'로 보임)
2. 신청 명단: `admin.html` → 클럽 신청 (운영자 + 2단계 인증).
3. 메일 알림(선택): Resend 같은 메일 발송 계정이 필요. Edge Function `club-notify`를 `notify.ts`로 배포(Verify JWT 끔) → Secrets 3개 → Database → Webhooks에서 `club_applications` INSERT에 연결, 헤더 `Authorization: Bearer <CLUB_HOOK_SECRET>`.

## 클럽 올리기 — `data/clubs.json`의 `clubs`에 한 덩어리
| 칸 | 내용 |
|---|---|
| `id` | 영문 소문자·숫자·`-` (신청 기록과 이어지니 나중에 바꾸지 않기) |
| `artist` | 작가 id (`data/artists.json`) |
| `status` | `open` 모집 중 · `full` 마감 · `draft`/`ended` 안 보임 |
| `title` `line` `about`(문단 목록) | 이름·한 줄 소개·소개 |
| `cells` | 함께 볼 전시 id 목록 |
| `venue` `address` `map`(https) | 거점 |
| `dates` | `[{ "at": "2027-03-06T14:00:00+09:00", "title": "첫 만남" }]` — 개수가 곧 '정규 n회' |
| `price_krw` `trial_krw` `seats` | 정규·1회 체험 가격(체험이 없으면 비움)·정원 |
| `gift` `refund` | 시즌 선물·환불 안내(비우면 '결제 안내 때 먼저 알려 드려요') |
| `i18n` | `{ "en": {…}, "zh": {…}, "ja": {…} }` — 위 글 칸의 번역, `dates` 안에도 |

| `poster` `logo` | (있으면) 카드·상세 위 그림과 그 위 흰 로고(투명 배경) — `assets/clubs/` 그림만 |
| `sessions` `apply_note` | (날짜가 없을 때) 회차별 커리큘럼 `[{ "title": "감각", "sub": "보고 느끼는 연습" }]` · 신청 버튼 아래 안내 한 줄 |
| `apply_url` | (작가가 직접 운영하는 클럽만) 작가 쪽 신청폼 https 주소 — 있으면 '작가가 직접 운영하는 클럽' 표시, 신청 버튼이 그 폼을 열고 ARTMOS는 신청 정보를 받지 않음. 이때는 일정·가격이 비어도 됨('신청폼에서 안내') |

장소·일정·가격이 하나라도 비면 화면에 나오지 않아요(`apply_url`이 있으면 장소만 있으면 돼요). 지금 올라간 것: 권지안 작가 OCC FAMILY 4기(`occ-family-4`, OCC 청담 아틀리에, 2026-12-21) — 모집이 끝나면 `status`를 `ended`로. 견본 보기: `artist.html?id=jin-kim&clubtest=1` (신청·찜은 저장 안 됨).

## 결제를 열기 전에
환불 기준(첫 모임 며칠 전까지 전액 등) 확정 → `refund`와 `refund.html`에 넣기, 토스 계약.
