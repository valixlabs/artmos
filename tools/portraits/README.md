# 작가 인물 누끼 (2026-12-14)

작가 페이지 첫 화면에 **그림(바탕) → 인물 누끼 → 이름** 순으로 겹쳐 보이게 하고, 같은 얼굴 데이터를 어디서든 불러 씀.

## 넣는 법
1. 작가 사진(인물이 잘 보이는 정면·상반신, 긴 변 1500px 이상 권장)을 `tools/portraits/src/<작가id>.jpg`로 올림.
   작가id: kim-gyuzin · kwon-jian · jang-seunghyo · shin-yejin · jin-kim · kim-baneul
2. main에 올리면 GitHub Actions **'작가 인물 누끼'**가 자동으로:
   - rembg + BiRefNet-portrait(둘 다 MIT)로 배경을 지움
   - `assets/artists/<작가id>/portrait.webp`(누끼, 투명 배경) · `portrait-face.webp`(얼굴 정사각형 512px)
   - `data/portraits.json`에 크기·얼굴 위치 기록
   - **원본 사진은 지움**(공개 저장소라 — 단, 올린 커밋 기록에는 남음)
3. 몇 분 뒤 사이트에 바로 나타남(앱도 웹을 불러오므로 다시 낼 필요 없음).

## 쓰는 곳
- `artist.html` 첫 화면(`.ar-hero-pt`, 스크롤하면 그림보다 조금 늦게 움직임) · 작가 목록 카드 오른쪽
- 피드에서 작가가 쓴 글·댓글의 동그란 얼굴(`talk.js` `face`)
- 전시 끝 '이 전시를 만든 작가' 카드(`artist-card.js`)
- 다른 곳: `import { loadPortraits, portraitOf, faceHTML } from './js/artist-face.js'`

## 지킬 것
- 사진은 **작가가 직접 주었거나 사용을 허락한 것만**(초상권). 인터넷에서 찾은 사진은 쓰지 않음.
- 촬영자 표기가 필요하면 `data/portraits.json`의 `credit`에 적기(다시 돌려도 남음).
- 사진이 없는 작가는 예전처럼 그림·이름만 보임.
