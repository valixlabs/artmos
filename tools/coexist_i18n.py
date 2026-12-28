import json
# v4 '자연의 자극' (2026-12-28)
T = {
"소리를 켜고, 화면을 마음껏 만져 보세요.":["Turn the sound on and touch everything.", "请打开声音，尽情触摸画面。", "音をオンにして、画面を思いきり触ってください。"],
"색이,<br>눈앞으로 쏟아졌다.":["Color<br>came pouring in.", "色彩，<br>倾泻到眼前。", "色が、<br>目の前にあふれてきた。"],
"날개를 천천히 쓸어 보세요":["Slowly stroke the wing", "慢慢抚过翅膀", "羽をゆっくりなでてみてください"],
"숨을 참고, 더 가까이 다가갔다.":["Holding a breath, leaning closer.", "屏住呼吸，又靠近了一点。", "息を止めて、もっと近づいた。"],
"모든 것이<br>쉬지 않고 움직였다.":["Everything<br>kept on moving.", "一切<br>都在不停地动。", "すべてが<br>休まず動いていた。"],
"가만히 손을 대고 기다려 보세요":["Rest a finger there, and wait", "把手轻轻放上去，等一等", "そっと指を置いて待ってみてください"],
"기다리면, 그쪽에서 다가왔다.":["If you waited, they came to you.", "只要等待，它们就会靠过来。", "待っていれば、向こうから近づいてきた。"],
"자연선택":["Natural Selection", "自然选择", "自然選択"],
"소리 끄기":["Sound off", "关闭声音", "音をオフ"],
"소리 켜기":["Sound on", "打开声音", "音をオン"],
"다음 자연을 불러오는 중…":["Bringing the next wonder…", "正在带来下一片自然…", "次の自然を呼んでいます…"],
"다음 →":["Next →", "下一个 →", "次へ →"],
"신예진 작가가 어릴 적 만난 자연":["Nature, as Shin Yejin met it as a child", "申艺真小时候遇见的自然", "シン・イェジンが子どもの頃に出会った自然"],
"너무 커서 무서웠고,<br>그래서 더 궁금했다.":["So big it was frightening,<br>and all the more fascinating.", "大得让人害怕，<br>也因此更加好奇。", "大きすぎてこわくて、<br>だからもっと知りたかった。"],
"들어가기":["Enter", "进入", "入る"],
"자연은 지금도 그만큼 크다.":["Nature is still just as big.", "自然如今依然那么大。", "自然は今も、あの頃のまま大きい。"],
"무서움보다 궁금함이 컸던 아이는 개구리를 주머니에 얼른 숨겼습니다. 조금이라도 더 오래 들여다보고 싶어서였습니다. 그때의 색과 움직임은 자라서 신예진의 작업이 되었습니다.":["A child whose curiosity was bigger than her fear quickly hid a frog in her pocket, just to look at it a little longer. Those colors and movements grew up to become Shin Yejin's work.", "那个好奇多过害怕的孩子，赶快把青蛙藏进了口袋，只为了能多看一会儿。当时的色彩与动态，后来长成了申艺真的作品。", "こわさより好奇心が大きかった子どもは、カエルを急いでポケットに隠しました。少しでも長く見つめていたかったからです。あの頃の色と動きは、やがてシン・イェジンの作品になりました。"],
"처음부터 다시":["Start again", "从头再来", "はじめから"],
"전시 행성 나가기":["Leave this exhibition planet", "离开展览星球", "展示惑星を出る"],
"신예진 작가의 어린 시절 기억에서 출발한 ARTMOS 기획 전시 · 작가와 협의 중<br>장면은 AI로 만든 이미지(RealVisXL)를 ARTMOS가 실시간으로 다시 조명한 상상이며, 작가의 작품이나 실제 장소가 아니에요<br>소리: earshot · 직접 합성":["An ARTMOS exhibition that begins with Shin Yejin's childhood memories · In discussion with the artist<br>The scenes are imagined: AI-generated images (RealVisXL) relit in real time by ARTMOS. They are not the artist's works or real places<br>Sound: earshot and original synthesis", "从申艺真的童年记忆出发的ARTMOS策划展 · 正在与艺术家协商<br>场景是ARTMOS将AI生成的图像（RealVisXL）实时重新打光的想象，并非艺术家的作品或真实地点<br>声音：earshot · 自制合成", "シン・イェジンの子どもの頃の記憶から始まるARTMOS企画展 · 作家と協議中<br>場面はAIで作った画像（RealVisXL）をARTMOSがリアルタイムで照らし直した想像で、作家の作品や実在の場所ではありません<br>音：earshot・自作の合成音"],
"자연은, 너무 컸다.":["Nature was simply too big.", "自然，实在太大了。", "自然は、大きすぎた。"],
"어둠을 문질러 보세요":["Rub away the darkness", "擦开黑暗", "暗闇をこすってみてください"],
"무서움보다, 궁금함이 더 컸다.":["Curiosity was bigger than fear.", "好奇，大过了害怕。", "こわさより、好奇心が大きかった。"],
"개구리다.":["A frog.", "是青蛙。", "カエルだ。"],
"꾹 눌러, 얼른 주머니에 숨겨요":["Press and hold to hide it in your pocket, quick", "长按，赶快藏进口袋", "長押しして、急いでポケットに隠して"],
"손끝의 빛으로 들여다보세요":["Look inside by the light of your fingertip", "用指尖的光往里看", "指先の光でのぞいてみてください"],
"더 오래, 더 가까이 보고 싶었다.":["Wanting to look longer, closer.", "想看得更久、更近。", "もっと長く、もっと近くで見たかった。"],
"그 자극은,<br>아직도 빛난다.":["That wonder<br>is still glowing.", "那份震撼，<br>至今仍在发光。", "あの衝撃は、<br>今も光っている。"],
"빛을 불러 모아 보세요":["Gather the lights", "把光聚拢过来", "光を呼び集めてみてください"],
"오래 들여다본 아이의 눈 속에서.":["In the eyes of a child who kept on looking.", "在那个久久凝视的孩子眼中。", "ずっと見つめていた子どもの目の中で。"]
}
D={'en':{},'zh':{},'ja':{}}
for k,(en,zh,ja) in T.items():
    D['en'][k]=en;D['zh'][k]=zh;D['ja'][k]=ja
body=json.dumps(D,ensure_ascii=False,indent=1)
js=f"""// c009 자연선택 화면 문구 번역(한·영·중·일, 2026-12-04 소유자: 언어가 빠져 있었음). 키는 한국어 문장(띄어쓰기는 한 칸으로 줄여 비교), 없으면 한국어.
// HTML은 data-t가 붙은 요소의 안쪽 글을 키로 씀. {{n}} 자리에 숫자. 원문은 tools/coexist_i18n.py — 고치면 다시 돌릴 것.
import {{ lang, langSwitcher }} from './i18n.js?v=7';
const norm = (s) => String(s).replace(/\\s+/g, ' ').trim();
const D = {body};
export {{ lang, langSwitcher }};
export function t(ko, vars) {{
  let s = (lang !== 'ko' && D[lang] && (D[lang][ko] || D[lang][norm(ko)])) || ko;
  if (vars) for (const k in vars) s = s.split(`{{${{k}}}}`).join(vars[k]);
  return s;
}}
export function applyHTML(root = document) {{ if (lang === 'ko') return; root.querySelectorAll('[data-t]').forEach((el) => {{ el.innerHTML = t(el.innerHTML); }}); }}
"""
import os;open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','coexist-i18n.js'),'w').write(js)
print(len(T))
