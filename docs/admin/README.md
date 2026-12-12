# ARTMOS 운영 페이지 (2026-12-03)

주소: **https://valixlabs.github.io/artmos/admin.html** (웹 전용, 검색엔진 제외). 코드 `admin.html` · `js/admin.js` · `css/admin.css`, 서버 규칙 `schema.sql`.

## 누가 들어가나
- `public.admins` 표에 있는 계정만. 처음 운영자: winwtr@valixlab.com (2026-12-03 넣음).
- 운영자 추가·빼기는 **SQL로만**(화면에서는 못 함 — 실수·계정 탈취 대비):
  ```sql
  insert into public.admins (user_id) select id from auth.users where email = '…';
  delete from public.admins where user_id = (select id from auth.users where email = '…');
  ```
- 모든 운영 기능은 서버 함수 안에서 운영자인지 다시 확인함(화면을 조작해도 운영자가 아니면 안 됨).

## 할 수 있는 것 (1단계)
- **작가 권한**: 가입한 이메일 + 작가 고르기(+ 글에 보일 이름) → 권한 주기. 지금 권한 목록(작가 계정 이메일만 보임), 빼기.
- **피드 관리**: 신고·숨김만 / 최근 전체. 글·댓글마다 신고 수, 숨기기·되살리기(되살리면 그 신고 기록은 지움), 지우기(글 사진도 함께).

## 운영자의 글쓰기
- 운영자는 모든 작가 페이지 피드에 글(사진 4장)·댓글을 쓸 수 있음. 이름은 **ARTMOS**, 배지 ARTMOS로 보임(작가가 쓴 것처럼 보이지 않게).
- 작가 이름으로 대신 올리고 싶으면 그 작가에 운영자 계정도 연결(작가 권한 주기)하면 그 작가 이름·ARTIST로 올라감 — 작가와 대리 운영을 합의한 경우에만.

## 일부러 안 넣은 것
- 회원 전체 목록·이메일 보기(개인정보 최소), 결제 금액 수정·환불(토스 관리자 화면에서), 운영자 추가(SQL로만).
- 2단계 후보: 소장 주문 보기, 전시 열고 닫기 버튼(지금은 `data/remote.json`), 공지 글.

## 2단계 인증 (2026-12-12)
- 운영 화면(admin.html)은 비밀번호 로그인 뒤 **인증 앱 6자리**를 한 번 더 넣어야 열림. 처음 들어가면 QR이 나오고, Google Authenticator·Microsoft Authenticator 같은 앱으로 찍어 등록함.
- 서버 관리 함수(`admin_*`)도 2단계 인증을 거친 로그인(aal2)만 받음 — `public.admin_guard()`, 적용 SQL `docs/security/2026-12-12-admin-mfa.sql`. 운영자로 작가 피드에 글쓰기(`is_admin()`)는 그대로 앱 일반 로그인으로 됨.
- 순서: ① admin.html에서 인증 앱 등록 ② SQL Editor에서 위 SQL 실행. (먼저 실행해도 잠기지 않음 — 등록에는 2단계 인증이 필요 없음)
- 휴대폰을 잃으면 SQL Editor에서 등록을 지우고 다시 등록:
  `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'winwtr@valixlab.com');`
