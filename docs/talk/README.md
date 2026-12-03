# 아티스트 피드 (2026-12-03) — X(트위터)처럼 '작가 글 + 자유로운 댓글'

작가 페이지(`artist.html?id=…`)의 **피드** 탭. 코드는 `js/talk.js`, 서버 표는 `schema.sql`.
작가 전용 로그인은 **`studio.html`(작가 스튜디오)**.

## 무엇이 되나
| | 누가 | 내용 |
|---|---|---|
| 글 | **작가 계정만** | 글(2,000자) + 사진 4장(자동으로 긴 변 1,600px로 줄여 올림), 글 속 주소는 눌러짐 |
| 댓글 | 로그인한 회원 누구나(항해명·약관 동의) | 500자, 댓글에 답글 한 단계, 작가 댓글은 ARTIST 표시 |
| 반응 | 로그인한 회원 | 하트, 공유(글 주소 `artist.html?id=…#post-번호` — 열면 그 글로 바로 가서 댓글이 펼쳐짐) |
| 지우기 | | 내 글·내 댓글. 작가는 자기 페이지의 모든 댓글 |
| 신고 | | 서로 다른 3명이면 자동 숨김 |

- 글은 5초, 댓글은 10초에 한 번만. 이름은 항해명(작가는 `display_name`)만 보이고 이메일은 안 보임.
- 로그인 안 했으면 읽기만 되고 '로그인하기'(앱은 마이 탭, 웹은 app.html).
- 서버 표가 아직 없으면 '아티스트 피드는 곧 열려요'.
- 작가 페이지 홈의 NOW 카드에 작가의 최신 글(사진·댓글 수·하트 수).

## 작가 스튜디오 `studio.html` (작가 전용 로그인)
- 작가 페이지 맨 아래 '작가이신가요? 작가 로그인 →'(웹에서만 보임), 또는 주소를 작가에게 직접 전달: `https://valixlabs.github.io/artmos/studio.html?id=kwon-jian`
- 이메일+비밀번호 로그인 → 연결된 작가 페이지의 피드가 바로 열림(글쓰기 칸 + 팬 댓글 관리). 한·영·중·일.
- 비밀번호 잊음 → 재설정 메일(이 페이지로 돌아옴, 같은 기기에서 열어야 함) → 새 비밀번호. 로그인 뒤 '비밀번호 바꾸기'·'로그아웃'.
- 계정 하나에 작가 페이지 여럿을 연결하면 위에서 고를 수 있음.
- 팬 회원가입·항해명·약관 화면을 거치지 않음(작가 계정은 운영자가 만듦).
- 웹 전용. 웹의 다른 페이지와 같은 로그인을 씀(작가가 같은 브라우저로 작가 페이지에 가도 글쓰기 칸이 보임).

## 켜는 순서 (소유자)
1. Supabase → SQL Editor에 `docs/talk/schema.sql` **전체**를 붙여 넣고 **Run**. (예전 판을 이미 돌렸어도 다시 돌리면 됨 — 표·사진 보관함 `talk`·규칙을 모두 맞춤)
2. **작가 계정 만들기**: Authentication → Users → **Add user → Create new user** → 작가 이메일 + 임시 비밀번호, **Auto Confirm User 켬** → Create.
3. 만든 사용자의 **UUID**를 복사해 SQL Editor에서:
   ```sql
   insert into public.artist_members (artist_id, user_id, display_name)
   values ('kwon-jian', 'UUID', '권지안');
   ```
   artist_id는 `data/artists.json`의 id: kim-gyuzin · kwon-jian · jang-seunghyo · shin-yejin · jin-kim
   (이름을 바꾸려면 `update public.artist_members set display_name = '…' where artist_id = '…';` — 이미 올린 글의 이름은 그대로)
4. 작가에게 `studio.html?id=…` 주소와 임시 비밀번호를 **따로**(문자·전화 등) 전하고, 첫 로그인 뒤 '비밀번호 바꾸기'를 부탁.
   (작가가 이미 ARTMOS 회원이면 2번 없이 그 계정 UUID로 3번만 하면 됨)

## 앱과 로그인
- 웹은 같은 출처의 로그인을 그대로 씀.
- 앱 안에서는 작가 페이지가 웹 출처(전시 틀)라 로그인이 따로임 → 페이지가 `artmos:need-token`을 보내면 앱(`app.js`)이 **로그인 토큰(1시간짜리)만** 웹 출처로 건넴. 새로 고침 토큰은 넘기지 않음. 쓰기 전마다 다시 받음.
- 이 부분은 앱 틀(`app.js`)이라 **앱을 다시 내야** 앱 안에서 댓글·하트가 됨. 그 전엔 앱 안에서는 읽기만.
- 작가는 웹 스튜디오에서 쓰는 것을 기본으로(앱 안에서는 스튜디오 링크를 숨김).

## 운영 메모
- 숨긴 글: `select * from talk_posts where hidden;` 되살리기: `update talk_posts set hidden = false where id = …;`
- 숨긴 댓글: `select * from talk_comments where hidden;`
- 신고 목록: `select * from talk_reports order by created_at desc;`
- 사진은 Storage `talk` 보관함(공개 읽기, 5MB, 그림만), 경로 `작가id/계정UUID/시각-번호.jpg`. 글을 지우면 사진도 지움.
- 예전 판의 레터·라운지 표(`talk_letters`·`talk_replies`)는 남아 있지만 화면에서 쓰지 않음.
- 정식 출시 전 할 일: 개인정보처리방침에 '작가 피드 댓글(항해명과 함께 저장, 탈퇴하면 삭제)·작가가 올린 사진' 항목 추가, 이용약관에 게시물 운영 정책(금지 내용·신고·숨김·작가의 댓글 삭제 권한) 추가, 작가 계약서에 피드 운영(작가가 직접 쓰는지, 대리 운영 여부, 올린 사진의 권리) 넣기.
- 나중에: 알림(새 글 푸시), 작가별 구독(유료 버블처럼)은 서버·결제 준비 뒤.
