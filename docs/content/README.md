# 콘텐츠 관리 (ARTMOS STUDIO 앱에서) — 2026-12-21

운영자가 ARTMOS STUDIO 앱에서 전시를 직접 관리해요. 고친 내용은 Supabase `public.site_content`에 들어가고,
웹·앱은 `js/live-content.js`로 받아 파일(`data/*.json`·시트) 위에 덮어써요. **앱을 다시 낼 필요 없음**(ARTMOS 앱 1.1 빌드 49부터 — 그 전 빌드는 파일만 읽음).

| 무엇 | 서버 칸 | 덮어쓰는 파일 |
|---|---|---|
| 전시 열기·닫기, 앱에서 열 전시 | `settings / remote` (`closed`, `appOpen`) | `data/remote.json` |
| 전시 정보(제목·부제·작가·기간·소개·상태·포스터·로고·번역) | `cell / <전시 id>` | `data/cells.json`·cells 시트 |
| 오프라인 전시 | `offline / <id>` (`deleted: true`면 숨김) | `data/offline.json`·offline 시트 |
| 클럽 | `club / <id>` (`deleted: true`면 숨김) | `data/clubs.json` |

- 서버 값이 있으면 그게 우선, 없으면 예전처럼 파일. 서버 값을 지우면(스튜디오의 '파일 값으로 되돌리기') 다시 파일 값.
- 쓰기는 운영자(`public.admins`) + 2단계 인증(aal2)만 — 서버 함수 `admin_content_put`·`admin_content_delete`가 확인. 받을 수 있는 칸·그림 주소(assets/… 또는 https)·링크(https)도 서버가 검사.
- 바꾼 기록은 `site_content_log`(스튜디오 '바꾼 기록').
- 포스터 그림은 공개 보관함 `content`(5MB, jpg·png·webp)에 올리고 그 주소를 씀.
- 스튜디오 초안(`studio_drafts` 표 + 비공개 보관함 `studio`)은 운영자만 봄. **특허 출원 전에는 ARTMOS에 공개하지 않음** — 공개 기능은 출원 뒤에 만듦.

## 처음 한 번 (소유자)
1. Supabase → SQL Editor → `docs/content/schema.sql` 붙여 넣고 Run (여러 번 돌려도 괜찮음).
2. ARTMOS STUDIO 앱 → 관리 → 운영자 계정으로 로그인 → 인증 앱 6자리.

## 시험
- 표가 없거나 서버가 안 되면 화면은 예전과 같음(파일만). 받은 값은 기기에 `artmos-live`로 남아 다음에 먼저 씀.
- 앱 시작은 서버를 최대 1.2초(처음엔 2.5초)까지만 기다림.
