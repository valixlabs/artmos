// 프랑스어·스페인어·인도네시아어에 빠진 영어 문장 찾기 (js/i18n-more.js 설명 참고)
//   mkdir -p /tmp/ac && npm i --prefix /tmp/ac acorn acorn-walk && AC=/tmp/ac/node_modules node tools/i18n-more/check.mjs
// 나온 문장을 js/lang/fr.js·es.js·id.js의 M(글)·F(함수)에 더하고 ?v를 올리면 됨. 고유명사처럼 영어 그대로 둘 것은 KEEP에.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), AC = process.env.AC || path.join(ROOT, 'node_modules');
const load = async (p) => import(pathToFileURL(p).href);
const acorn = await load(path.join(AC, 'acorn/dist/acorn.mjs')), walk = await load(path.join(AC, 'acorn-walk/dist/walk.mjs'));
const KEEP = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/i18n-more/keep.json'), 'utf8')));
const SKIP = new Set(['admin.js', 'i18n-more.js', 'sansa.js', 'sakamoto-lab.js', 'bitssal-narrator.js', 'app-intro.js']); // 닫힌 전시(산사·async)는 영어로 보임
const HAN = /[가-힣]/, CJ = /[\u3040-\u30ff\u4e00-\u9fff]/, key = (p) => p.key && (p.key.name ?? p.key.value);
const need = new Map(), needF = new Map(), add = (s, f) => { if (/[A-Za-z]/.test(s) && !HAN.test(s) && !need.has(s)) need.set(s, f); };
const txt = (n) => !n ? null : n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null;
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((x) => x.endsWith('.js') && !SKIP.has(x))) {
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), top = {};
  ast.body.forEach((d) => { if (d.type === 'VariableDeclaration') d.declarations.forEach((v) => { if (v.id.name) top[v.id.name] = v.init; }); });
  const coll = (n) => { if (!n) return; const t = txt(n); if (t != null) return add(t, f);
    if (n.type === 'ObjectExpression') n.properties.forEach((p) => coll(p.value)); else if (n.type === 'ArrayExpression') n.elements.forEach(coll);
    else if (n.type === 'Identifier' && top[n.name]) coll(top[n.name]); else if (n.type === 'ArrowFunctionExpression') needF.set(src.slice(n.start, n.end), f); };
  walk.full(ast, (n) => {
    if (n.type === 'ObjectExpression') { const m = Object.fromEntries(n.properties.filter((p) => p.key).map((p) => [key(p), p.value])); if (m.en && (m.zh || m.ja)) coll(m.en); }
    if (n.type === 'ArrayExpression' && (n.elements.length === 3 || n.elements.length === 4)) { const e = n.elements.map(txt), [en, zh, ja] = e.slice(-3); if (en && zh && ja && CJ.test(zh) && CJ.test(ja) && !HAN.test(zh) && !CJ.test(en) && (e.length === 3 || HAN.test(e[0] || ''))) add(en, f); }
    if (n.type === 'CallExpression') { if (n.callee.name === 'xl') { const t = txt(n.arguments[0]); if (t) add(t, f); }
      const a = n.arguments[0]; if (n.callee.property?.name === 'assign' && a?.type === 'MemberExpression' && a.property.name === 'en') n.arguments.slice(1).forEach(coll); }
  });
}
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f + '.json'), 'utf8')), CLOSED = /^c00[46](:|$)/;
for (const f of ['i18n', 'artists', 'clubs', 'offline', 'artworks']) (function w(o, k, en) {
  if (typeof o === 'string') { if ((en || /_en$/.test(k)) && !/^https?:/.test(o)) add(o, 'data/' + f); return; }
  if (o && typeof o === 'object' && !(f === 'artworks' && o.sample)) for (const [a, b] of Object.entries(o)) if (!CLOSED.test(a)) w(b, a, en || (a === 'en' && b && typeof b === 'object'));
})(J(f), '', false);
let bad = 0;
for (const l of ['fr', 'es', 'id']) {
  const D = await load(path.join(ROOT, 'js/lang', l + '.js')), ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  const miss = [...need].filter(([s]) => !(s in D.M) && !KEEP.has(s)), mf = [...needF].filter(([s]) => !D.F.has(s) && !/toLocaleString/.test(s) && /[A-Za-z]{4}/.test(s.replace(/\$\{[^}]*\}|<[^>]+>/g, ''))), wrong = Object.entries(D.M).filter(([a, b]) => ph(a) !== ph(b));
  console.log(`${l}: 문장 ${Object.keys(D.M).length} · 함수 ${D.F.size} · 빠진 문장 ${miss.length} · 빠진 함수 ${mf.length} · {n} 자리가 다른 것 ${wrong.length}`);
  [...miss, ...mf].forEach(([s, f]) => console.log('  ', f, JSON.stringify(s).slice(0, 200))); wrong.forEach(([a]) => console.log('   자리', a)); bad += miss.length + mf.length + wrong.length;
}
process.exit(bad ? 1 : 0);
