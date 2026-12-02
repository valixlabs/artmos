# 아티스트 톡 (2026-12-02) — 버블·위버스 참고

작가 페이지(`artist.html`)의 맨 위 **TALK** 칸. 코드는 `js/talk.js`, 서버 표는 `schema.sql`.

## 무엇이 되나
| | 버블처럼 — 작가 레터 | 위버스처럼 — 라운지 |
|---|---|---|
| 쓰는 사람 | 작가 계정만 | 로그인한 누구나(작가 글은 ARTIST 표시·흰 테두리) |
| 보는 사람 | 모두 | 모두 |
| 반응 | 팬 답장 — **그 팬과 작가만** 봄 | 하트, 최신순/하트순 |
| 특징 | 레터에 `{이름}`을 쓰면 보는 사람의 항해명으로 바뀜 | 15초에 한 번만 쓰기 |

- 신고: 서로 다른 3명이 신고하면 자동으로 숨김. 내 글·답장·레터는 지울 수 있음.
- 이름은 **항해명만** 보임(이메일 등은 안 보임). 항해명·약관 동의를 마친 회원만 쓸 수 있음.
- 로그인 안 했으면 읽기만 되고 '로그인하기'(앱은 마이 탭, 웹은 app.html).
- 서버 표가 아직 없으면 화면에 '작가 톡은 곧 열려요'.

## 켜는 순서 (소유자)
1. Supabase → SQL Editor에 `docs/talk/schema.sql` 전체를 붙여 넣고 **Run**.
2. 작가에게 ARTMOS 가입(항해명·약관 동의까지)을 부탁.
3. Authentication → Users에서 작가 계정의 UUID를 복사해 SQL Editor에서:
   `insert into public.artist_members (artist_id, user_id) values ('kwon-jian', 'UUID');`
   (artist_id는 `data/artists.json`의 id: kim-gyuzin · kwon-jian · jang-seunghyo · shin-yejin · jin-kim)
4. 작가가 자기 작가 페이지에 들어가면 '레터 보내기' 칸이 보임.

## 앱과 로그인
- 웹은 같은 출처의 로그인을 그대로 씀.
- 앱 안에서는 작가 페이지가 웹 출처(전시 틀)라 로그인이 따로임 → 페이지가 `artmos:need-token`을 보내면 앱(`app.js`)이 **로그인 토큰(1시간짜리)만** 웹 출처로 건넴. 새로 고침 토큰은 넘기지 않음(앱 로그인이 꼬이지 않게). 쓰기 전마다 다시 받음.
- 이 부분은 앱 틀(`app.js`)이라 **앱을 다시 내야** 앱 안에서 글쓰기가 됨. 그 전엔 앱 안에서는 읽기만.

## 운영 메모
- 숨긴 글: `select * from talk_posts where hidden;` 되살리기: `update talk_posts set hidden = false where id = …;`
- 신고 목록: `select * from talk_reports order by created_at desc;`
- 정식 출시 전 할 일: 개인정보처리방침에 '작가 톡 글·답장(항해명과 함께 저장, 탈퇴하면 삭제)' 항목 추가, 이용약관에 게시물 운영 정책(금지 내용·신고·숨김) 추가, 작가 계약서에 팬 소통 창구 운영(작가가 직접 쓰는지, 대리 운영 여부) 넣기.
- 나중에: 사진 레터(Storage), 알림(푸시), 작가별 구독(유료 버블처럼)은 서버·결제 준비 뒤.
