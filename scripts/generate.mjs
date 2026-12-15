#!/usr/bin/env node
// Zero-dependency generator for the mili-xi GitHub profile visuals.
// Static art (hero, terminal, project cards, footer) is always rebuilt.
// Data-driven charts (stats, languages, activity) need GITHUB_TOKEN and only read PUBLIC data.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets');
const LOGIN = process.env.PROFILE_USER || 'mili-xi';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const C = {
  bg0: '#0b0d1a', bg1: '#160f2f', bg2: '#071a24', panel: '#0f1324',
  pink: '#ff6fb5', violet: '#a78bfa', mint: '#6ef2c3', cyan: '#67e8f9', amber: '#fbbf24',
  text: '#e6edf3', sub: '#aab4c3', dim: '#6b7489', line: '#262c44',
};
const SANS = `'Segoe UI','PingFang SC','Microsoft YaHei','Noto Sans CJK SC','Noto Sans SC','Helvetica Neue',Arial,sans-serif`;
const MONO = `'JetBrains Mono','Cascadia Code','SFMono-Regular',Consolas,Menlo,'Microsoft YaHei','Noto Sans Mono CJK SC',monospace`;
const BASE_CSS = `.sans{font-family:${SANS}}.mono{font-family:${MONO}}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isWide = (ch) => /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/.test(ch);
const tw = (s, fs, mono = false) => [...String(s)].reduce((w, ch) => w + (isWide(ch) ? fs : fs * (mono ? 0.6 : 0.56)), 0);
const r1 = (n) => Math.round(n * 10) / 10;
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const svg = (w, h, label, body, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${BASE_CSS}${css}</style>
${body}
</svg>
`;

const PETAL = 'M0,8 C-7,3 -7,-5 -1.6,-8 L0,-5.4 L1.6,-8 C7,-5 7,3 0,8Z';

// ---------------------------------------------------------------- hero
function hero() {
  const W = 1200, H = 380, cx = 960, cy = 190;
  const rand = rng(7);
  const petals = Array.from({ length: 16 }, () => ({
    x: Math.round(30 + rand() * 1120), delay: -(rand() * 14).toFixed(1), dur: (9 + rand() * 7).toFixed(1),
    s: (0.7 + rand() * 0.9).toFixed(2), o: (0.35 + rand() * 0.5).toFixed(2),
  }));
  const stars = Array.from({ length: 46 }, () => ({ x: r1(rand() * W), y: r1(rand() * H), r: r1(0.5 + rand() * 1.3), d: -(rand() * 3).toFixed(1) }));
  const orbit = (r) => `M${cx},${cy - r} a${r},${r} 0 1,1 0,${2 * r} a${r},${r} 0 1,1 0,${-2 * r}`;
  const nodes = [
    { r: 96, label: 'LLM', color: C.cyan, dur: 16, begin: 0 },
    { r: 96, label: 'MCP', color: C.pink, dur: 16, begin: -8 },
    { r: 152, label: 'Skills', color: C.mint, dur: 27, begin: 0 },
    { r: 152, label: 'Workflow', color: C.violet, dur: 27, begin: -9 },
    { r: 152, label: 'Content', color: C.amber, dur: 27, begin: -18 },
  ];
  const chipList = [['MCP', C.pink], ['Agent Skills', C.violet], ['Automation', C.mint], ['AI Content', C.cyan], ['Open Source', C.amber]];
  let x = 72;
  const chips = chipList.map(([t, col], i) => {
    const w = Math.round(tw(t, 13, true) + 28);
    const g = `<g class="fade" style="animation-delay:${1.1 + i * 0.12}s"><rect x="${x}" y="306" width="${w}" height="30" rx="15" fill="${col}" fill-opacity=".12" stroke="${col}" stroke-opacity=".7"/><text x="${x + w / 2}" y="326" text-anchor="middle" class="mono" font-size="13" fill="${col}">${esc(t)}</text></g>`;
    x += w + 10; return g;
  }).join('');

  const body = `<defs>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="24"/></clipPath>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset=".55" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/></linearGradient>
<linearGradient id="title" x1="0" y1="0" x2="1" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="${C.pink}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.mint}"/>
<animateTransform attributeName="gradientTransform" type="translate" values="0 0;0.5 0;0 0" dur="8s" repeatCount="indefinite"/></linearGradient>
<radialGradient id="core" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd1e8"/><stop offset=".45" stop-color="${C.pink}"/><stop offset="1" stop-color="#6d28d9"/></radialGradient>
<radialGradient id="fadeMask" cx=".3" cy=".45" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="gridMask"><rect width="${W}" height="${H}" fill="url(#fadeMask)"/></mask>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".06"/></pattern>
<linearGradient id="petal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd1e8"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="46"/></filter>
<filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g filter="url(#blur)" opacity=".75">
<circle class="blob" cx="260" cy="90" r="150" fill="${C.pink}" fill-opacity=".35"/>
<circle class="blob b2" cx="980" cy="300" r="170" fill="${C.violet}" fill-opacity=".35"/>
<circle class="blob b3" cx="640" cy="360" r="140" fill="${C.mint}" fill-opacity=".18"/>
</g>
<rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gridMask)"/>
${stars.map((s) => `<circle class="tw" cx="${s.x}" cy="${s.y}" r="${s.r}" fill="#fff" style="animation-delay:${s.d}s"/>`).join('')}
${petals.map((p) => `<g transform="translate(${p.x},0)"><g class="petal" style="animation-duration:${p.dur}s;animation-delay:${p.delay}s"><path d="${PETAL}" fill="url(#petal)" opacity="${p.o}" transform="scale(${p.s})"/></g></g>`).join('')}

<!-- orbit system -->
<circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${C.violet}" stroke-opacity=".18"/>
<circle cx="${cx}" cy="${cy}" r="152" fill="none" stroke="${C.mint}" stroke-opacity=".12"/>
<circle class="ring" cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${C.pink}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="3 12"/>
<circle class="ring r2" cx="${cx}" cy="${cy}" r="152" fill="none" stroke="${C.cyan}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="2 9"/>
<circle class="ring r3" cx="${cx}" cy="${cy}" r="124" fill="none" stroke="${C.violet}" stroke-opacity=".35" stroke-dasharray="40 160"/>
<circle class="pulse" cx="${cx}" cy="${cy}" r="46" fill="none" stroke="${C.pink}" stroke-width="2"/>
<circle cx="${cx}" cy="${cy}" r="46" fill="url(#core)" filter="url(#glow)"/>
<text x="${cx}" y="${cy - 1}" text-anchor="middle" class="mono" font-size="14" font-weight="700" fill="#fff" letter-spacing="1.5">AGENT</text>
<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="mono" font-size="10" fill="#ffe4f1" opacity=".85">mili-xi</text>
${nodes.map((n) => `<g><circle r="7" fill="${n.color}" filter="url(#glow)"/><circle r="3" fill="#fff"/><text x="12" y="4" class="mono lbl" font-size="13" font-weight="600" fill="${n.color}">${n.label}</text><animateMotion dur="${n.dur}s" begin="${n.begin}s" repeatCount="indefinite" path="${orbit(n.r)}"/></g>`).join('\n')}

<!-- headline -->
<g class="fade" style="animation-delay:.1s"><text x="72" y="96" class="mono" font-size="15" fill="${C.mint}" letter-spacing="3">› HELLO WORLD · 你好呀</text></g>
<g class="fade" style="animation-delay:.3s">
<text x="70" y="172" class="sans" font-size="78" font-weight="800" fill="${C.pink}" opacity=".45" filter="url(#soft)">蜜璃不蜜璃</text>
<text x="70" y="172" class="sans" font-size="78" font-weight="800" fill="url(#title)">蜜璃不蜜璃</text>
</g>
<g class="fade" style="animation-delay:.55s"><text x="73" y="216" class="mono" font-size="21" fill="${C.text}"><tspan fill="${C.pink}">@</tspan>mili-xi <tspan fill="${C.dim}">·</tspan> AI Agent &amp; Automation Builder</text></g>
<g class="fade" style="animation-delay:.75s"><text x="73" y="256" class="sans" font-size="19" fill="${C.sub}">把想法做成会自己干活的 Agent，让重复的事交给自动化。</text></g>
<g class="fade" style="animation-delay:.9s"><text x="73" y="283" class="sans" font-size="15" font-style="italic" fill="${C.dim}">Turning ideas into agents that get real work done.</text></g>
${chips}
<rect x="0" y="${H - 3}" width="${W}" height="3" fill="url(#title)" opacity=".8"/>
</g>`;

  const css = `
.blob{animation:drift 14s ease-in-out infinite alternate}.b2{animation-duration:18s;animation-delay:-6s}.b3{animation-duration:22s;animation-delay:-3s}
@keyframes drift{0%{transform:translate(0,0)}50%{transform:translate(70px,-30px)}100%{transform:translate(-50px,25px)}}
.petal{animation-name:fall;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes fall{0%{transform:translate(0,-30px) rotate(0deg);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translate(90px,410px) rotate(330deg);opacity:0}}
.tw{animation:tw 3.2s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:.9}}
.fade{animation:fadeUp .9s ease-out both}@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
.ring{transform-origin:${cx}px ${cy}px;animation:spin 30s linear infinite}.r2{animation-duration:48s;animation-direction:reverse}.r3{animation-duration:12s}
@keyframes spin{to{transform:rotate(360deg)}}
.pulse{transform-origin:${cx}px ${cy}px;animation:pulse 3.2s ease-in-out infinite}@keyframes pulse{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.25);opacity:0}}
.lbl{paint-order:stroke;stroke:${C.bg0};stroke-width:4px;stroke-linejoin:round}`;
  return svg(W, H, '蜜璃不蜜璃 · mili-xi — AI Agent & Automation Builder', body, css);
}

// ---------------------------------------------------------------- terminal
function terminal() {
  const W = 900, T = 9;
  const P = `<tspan fill="${C.pink}">❯</tspan> `;
  const lines = [
    { html: `${P}<tspan fill="${C.cyan}">whoami</tspan>`, cmd: true },
    { html: `<tspan fill="${C.text}">蜜璃不蜜璃 (mili-xi)</tspan><tspan fill="${C.dim}"> · </tspan><tspan fill="${C.sub}">AI Agent / 自动化工具开发者</tspan>` },
    { html: `${P}<tspan fill="${C.cyan}">cat</tspan> <tspan fill="${C.text}">focus.txt</tspan>`, cmd: true },
    { html: ['AI Agents', 'MCP Servers', 'Agent Skills', 'AI 内容生产'].map((t, i) => `<tspan fill="${[C.pink, C.violet, C.mint, C.amber][i]}">◆</tspan><tspan fill="${C.text}"> ${t}   </tspan>`).join('') },
    { html: `${P}<tspan fill="${C.cyan}">ls</tspan> <tspan fill="${C.text}">~/shipping</tspan>`, cmd: true },
    { html: `<tspan fill="${C.violet}">zhixin-ai-community/</tspan>  <tspan fill="${C.violet}">zhixin-copywriting-skill/</tspan>  <tspan fill="${C.violet}">windows-video-production-skill/</tspan>` },
    { html: `${P}<tspan fill="${C.cyan}">echo</tspan> <tspan fill="${C.amber}">$MOTTO</tspan>`, cmd: true },
    { html: `<tspan fill="${C.mint}">"Build once, let agents run forever."</tspan><tspan fill="${C.dim}">  # 写一次，让 Agent 一直跑下去</tspan>` },
  ];
  const y0 = 82, step = 30, H = y0 + lines.length * step + 40;
  let t = 0.3;
  const clips = [], texts = [];
  lines.forEach((l, i) => {
    const y = y0 + i * step;
    const dur = l.cmd ? 0.55 : 0.35;
    const start = t, end = t + dur; t = end + (l.cmd ? 0.15 : 0.45);
    clips.push(`<clipPath id="c${i}"><rect x="20" y="${y - 21}" height="30" width="860"><animate attributeName="width" values="0;0;860" keyTimes="0;${(start / T).toFixed(3)};${(end / T).toFixed(3)}" dur="${T}s" fill="freeze"/></rect></clipPath>`);
    texts.push(`<text x="28" y="${y}" class="mono" font-size="15" clip-path="url(#c${i})" xml:space="preserve">${l.html}</text>`);
  });
  const yc = y0 + lines.length * step;
  const body = `<defs>
<linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.pink}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.mint}"/></linearGradient>
${clips.join('\n')}
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="#0d1117" stroke="url(#bd)" stroke-width="1.5"/>
<path d="M1,40 V17 a16,16 0 0 1 16,-16 H${W - 17} a16,16 0 0 1 16,16 V40 Z" fill="#161b22"/>
<line x1="1" y1="40" x2="${W - 1}" y2="40" stroke="${C.line}"/>
<circle cx="26" cy="21" r="6" fill="#ff5f57"/><circle cx="46" cy="21" r="6" fill="#febc2e"/><circle cx="66" cy="21" r="6" fill="#28c840"/>
<text x="${W / 2}" y="26" text-anchor="middle" class="mono" font-size="13" fill="#8b949e">mili-xi@agent-lab: ~</text>
${texts.join('\n')}
<text x="28" y="${yc}" class="mono" font-size="15" fill="${C.pink}">❯</text>
<rect class="cursor" x="44" y="${yc - 14}" width="9" height="18" fill="${C.mint}"/>`;
  const css = `.cursor{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}`;
  return svg(W, H, 'whoami — 蜜璃不蜜璃 (mili-xi), AI Agent / automation developer', body, css);
}

// ---------------------------------------------------------------- project cards
const LANG = { JavaScript: '#f1e05a', Python: '#3572A5', TypeScript: '#3178c6', Markdown: '#083fa1', Astro: '#ff5a03' };
const PROJECTS = [
  {
    file: 'card-zhixin-ai-community', wide: true, accent: C.pink, glyph: '智', owner: 'mili-xi /', title: 'zhixin-ai-community', badge: 'MIT · OPEN SOURCE',
    zh: ['智心AI Community：MIT 开源的 AI 内容创作、多平台发布', '与 MCP 自动化工作台，支持本地运行和私有化部署。'],
    en: 'Open-source AI content studio · multi-platform publishing · MCP automation · self-hostable',
    langs: ['JavaScript', 'Python', 'TypeScript'], tags: [],
    features: [['AI 内容创作', 'Content Studio', C.pink], ['多平台发布', 'Multi-platform', C.violet], ['MCP 自动化', 'MCP Automation', C.mint], ['私有化部署', 'Self-host', C.cyan]],
  },
  {
    file: 'card-copywriting-skill', accent: C.violet, glyph: '文', owner: 'mili-xi /', title: 'zhixin-copywriting-skill', badge: 'MIT · SKILL',
    zh: ['面向 Codex 和 Claude Code 的中文文案 Skill，', '支持事实核对、Markdown 交付和可选智心 AI MCP。'],
    en: 'Chinese copywriting skill for coding agents, with fact-checking.',
    langs: ['JavaScript'], tags: ['Codex', 'Claude Code'],
  },
  {
    file: 'card-video-skill', accent: C.mint, glyph: '影', owner: 'mili-xi /', title: 'windows-video-production-skill', badge: 'MIT · SKILL',
    zh: ['Windows 本地视频制作 Agent Skill，涵盖工程迁移、', '无密钥验收、脚本预检和可选 MCP 接入。'],
    en: 'Local video-production skill for agents running on Windows.',
    langs: ['Markdown'], tags: ['Video', 'MCP'],
  },
  {
    file: 'card-ruhao-book', accent: C.cyan, glyph: '书', owner: 'book.ruhaocat.it.com', title: 'Ruhao Book', badge: 'LIVE SITE ↗',
    zh: ['中英双语 AI 知识站：体系课、工具库与小产品，', '持续更新的 AI 学习与实践笔记。'],
    en: 'Bilingual AI knowledge site — courses, toolkit & products.',
    langs: ['Astro'], tags: ['Pagefind', 'Bilingual'],
  },
  {
    file: 'card-campus-accounting', accent: C.amber, glyph: '账', owner: 'mili-xi /', title: 'campus-accounting', badge: 'MINI PROGRAM',
    zh: ['一款面向校园场景的财务防控小程序。'],
    en: 'A campus finance risk-control mini program.',
    langs: ['JavaScript'], tags: ['Campus'],
  },
];

function card(p) {
  const W = p.wide ? 1200 : 600, H = p.wide ? 230 : 210, a = p.accent;
  const fz = p.wide ? 17 : 15, lh = p.wide ? 28 : 24, y0 = p.wide ? 112 : 104;
  const bw = Math.round(tw(p.badge, 11.5, true) + 24);
  let bx = 30;
  const by = H - 30;
  const langs = p.langs.map((l) => { const s = `<circle cx="${bx + 6}" cy="${by - 4}" r="6" fill="${LANG[l] || C.dim}"/><text x="${bx + 18}" y="${by + 1}" class="sans" font-size="13" fill="${C.sub}">${l}</text>`; bx += Math.round(tw(l, 13) + 34); return s; }).join('');
  const tags = p.tags.map((t) => { const w = Math.round(tw(t, 12, true) + 20); const s = `<rect x="${bx}" y="${by - 16}" width="${w}" height="24" rx="12" fill="${a}" fill-opacity=".1" stroke="${a}" stroke-opacity=".55"/><text x="${bx + w / 2}" y="${by + 1}" text-anchor="middle" class="mono" font-size="12" fill="${a}">${esc(t)}</text>`; bx += w + 8; return s; }).join('');
  const features = (p.features || []).map(([zh, en, col], i) => {
    const fx = 770 + (i % 2) * 205, fy = 70 + Math.floor(i / 2) * 64;
    return `<g class="pop" style="animation-delay:${0.2 + i * 0.12}s"><rect x="${fx}" y="${fy}" width="192" height="52" rx="12" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-opacity=".45"/><circle cx="${fx + 20}" cy="${fy + 26}" r="5" fill="${col}"/><text x="${fx + 34}" y="${fy + 23}" class="sans" font-size="15" font-weight="600" fill="${C.text}">${esc(zh)}</text><text x="${fx + 34}" y="${fy + 40}" class="mono" font-size="11" fill="${C.dim}">${esc(en)}</text></g>`;
  }).join('');
  const body = `<defs>
<linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1426"/><stop offset="1" stop-color="#1a1235"/></linearGradient>
<linearGradient id="cbd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".9"/><stop offset=".6" stop-color="${C.violet}" stop-opacity=".35"/><stop offset="1" stop-color="${a}" stop-opacity=".15"/></linearGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
<clipPath id="fr"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>
</defs>
<g clip-path="url(#fr)">
<rect width="${W}" height="${H}" fill="url(#cbg)"/>
<circle class="glow" cx="${W - 60}" cy="20" r="${p.wide ? 140 : 90}" fill="${a}" fill-opacity=".28" filter="url(#blur)"/>
<rect class="shine" x="-200" y="0" width="120" height="${H}" fill="#fff" fill-opacity=".035" transform="skewX(-20)"/>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="none" stroke="url(#cbd)" stroke-width="1.5"/>
<rect x="28" y="26" width="46" height="46" rx="13" fill="${a}" fill-opacity=".14" stroke="${a}" stroke-opacity=".7"/>
<text x="51" y="57" text-anchor="middle" class="sans" font-size="23" font-weight="700" fill="${a}">${p.glyph}</text>
<text x="90" y="42" class="mono" font-size="12" fill="${C.dim}">${esc(p.owner)}</text>
<text x="90" y="66" class="sans" font-size="${p.wide ? 25 : 21}" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
<rect x="${W - 28 - bw}" y="28" width="${bw}" height="26" rx="13" fill="${a}" fill-opacity=".14" stroke="${a}" stroke-opacity=".6"/>
<text x="${W - 28 - bw / 2}" y="45" text-anchor="middle" class="mono" font-size="11.5" font-weight="600" fill="${a}">${esc(p.badge)}</text>
${p.zh.map((l, i) => `<text x="30" y="${y0 + i * lh}" class="sans" font-size="${fz}" fill="#d0d7de">${esc(l)}</text>`).join('')}
<text x="30" y="${y0 + p.zh.length * lh + (p.wide ? 0 : -2)}" class="sans" font-size="${p.wide ? 13.5 : 12.5}" fill="${C.dim}">${esc(p.en)}</text>
${langs}${tags}${features}`;
  const css = `.glow{animation:breathe 6s ease-in-out infinite}@keyframes breathe{0%,100%{opacity:.7}50%{opacity:1}}
.shine{animation:shine 7s ease-in-out infinite}@keyframes shine{0%,60%{transform:translateX(0) skewX(-20deg)}100%{transform:translateX(${W + 400}px) skewX(-20deg)}}
.pop{animation:pop .7s ease-out both}@keyframes pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;
  return svg(W, H, `${p.title} — ${p.zh.join('')}`, body, css);
}

// ---------------------------------------------------------------- footer
function footer() {
  const W = 1200, H = 150;
  const wave = (y, a, period) => { let d = `M0,${y} Q${period / 4},${y - a} ${period / 2},${y}`; for (let x = period; x <= W * 2; x += period / 2) d += ` T${x},${y}`; return d + ` L${W * 2},${H} L0,${H} Z`; };
  const body = `<defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.pink}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.mint}"/></linearGradient>
<clipPath id="fr"><rect width="${W}" height="${H}" rx="24"/></clipPath></defs>
<g clip-path="url(#fr)">
<rect width="${W}" height="${H}" fill="${C.bg0}"/>
<path class="w1" d="${wave(92, 16, 300)}" fill="url(#w)" opacity=".22"/>
<path class="w2" d="${wave(106, 12, 400)}" fill="url(#w)" opacity=".35"/>
<path class="w3" d="${wave(122, 8, 240)}" fill="url(#w)" opacity=".55"/>
</g>
<text x="${W / 2}" y="52" text-anchor="middle" class="sans" font-size="24" font-weight="700" fill="${C.text}">感谢来访 <tspan fill="${C.pink}">✦</tspan> Thanks for stopping by</text>
<text x="${W / 2}" y="80" text-anchor="middle" class="mono" font-size="13" fill="${C.sub}">Build once, let agents run forever.</text>`;
  const css = `.w1{animation:flow 14s linear infinite}.w2{animation:flow 20s linear infinite reverse}.w3{animation:flow 10s linear infinite}
@keyframes flow{from{transform:translateX(0)}to{transform:translateX(-${W}px)}}`;
  return svg(W, H, 'Thanks for stopping by', body, css);
}

// ---------------------------------------------------------------- data
async function fetchData() {
  const query = `query($login:String!){user(login:$login){createdAt
repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount nodes{name licenseInfo{spdxId} languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}
contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': `${LOGIN}-profile-generator` },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub GraphQL failed: ${res.status} ${JSON.stringify(json.errors || json)}`);
  return json.data.user;
}

function summarize(u) {
  const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  let longest = 0, run = 0;
  for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1, current = 0;
  if (i >= 0 && days[i].contributionCount === 0) i--; // today may simply not have activity yet
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
  const langs = new Map();
  for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
    const cur = langs.get(e.node.name) || { name: e.node.name, color: e.node.color || C.dim, size: 0 };
    cur.size += e.size; langs.set(e.node.name, cur);
  }
  return {
    total: u.contributionsCollection.contributionCalendar.totalContributions,
    weeks: u.contributionsCollection.contributionCalendar.weeks.map((w) => ({ start: w.contributionDays[0].date, count: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0) })),
    activeDays: days.filter((d) => d.contributionCount > 0).length, dayCount: days.length,
    longest, current,
    peakWeek: Math.max(0, ...u.contributionsCollection.contributionCalendar.weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0))),
    repos: u.repositories.totalCount,
    licensed: u.repositories.nodes.filter((r) => r.licenseInfo && r.licenseInfo.spdxId && r.licenseInfo.spdxId !== 'NOASSERTION').length,
    since: u.createdAt.slice(0, 7),
    langs: [...langs.values()].sort((a, b) => b.size - a.size),
    updated: new Date().toISOString().slice(0, 10),
  };
}

const panel = (W, H, a1 = C.pink, a2 = C.mint) => `<defs>
<linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1426"/><stop offset="1" stop-color="#170f30"/></linearGradient>
<linearGradient id="pbd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a1}" stop-opacity=".8"/><stop offset=".5" stop-color="${C.violet}" stop-opacity=".3"/><stop offset="1" stop-color="${a2}" stop-opacity=".6"/></linearGradient>
<linearGradient id="acc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.pink}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.mint}"/></linearGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="url(#pbg)" stroke="url(#pbd)" stroke-width="1.5"/>`;

function statsCard(s) {
  const W = 600, H = 280, cx = 140, cy = 160, r = 70;
  const rows = [
    ['过去一年贡献', 'Contributions', s.total, C.pink],
    ['最长连续', 'Longest streak', `${s.longest} 天`, C.violet],
    ['单周峰值', 'Peak week', s.peakWeek, C.mint],
    ['公开原创仓库', 'Public repos', s.repos, C.cyan],
    ['开源许可项目', 'Licensed', s.licensed, C.amber],
    ['加入 GitHub', 'Since', s.since, C.sub],
  ];
  const body = `${panel(W, H)}
<text x="28" y="44" class="sans" font-size="18" font-weight="700" fill="${C.text}">GitHub 数据 <tspan class="mono" font-size="13" font-weight="400" fill="${C.dim}">· Stats</tspan></text>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.line}" stroke-width="14"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#acc)" stroke-width="14" stroke-opacity=".85" filter="url(#glow)"/>
<circle class="spin" cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="${C.violet}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="2 8"/>
<text x="${cx}" y="${cy + 2}" text-anchor="middle" class="mono" font-size="36" font-weight="700" fill="${C.text}">${s.activeDays}</text>
<text x="${cx}" y="${cy + 26}" text-anchor="middle" class="sans" font-size="13" fill="${C.sub}">活跃天数</text>
<text x="${cx}" y="${cy + 42}" text-anchor="middle" class="mono" font-size="10" fill="${C.dim}">active days</text>
${rows.map(([zh, en, v, col], i) => { const y = 92 + i * 31; return `<g class="row" style="animation-delay:${0.15 + i * 0.1}s"><circle cx="272" cy="${y - 5}" r="4.5" fill="${col}"/><text x="286" y="${y}" class="sans" font-size="14" fill="#c9d1d9">${zh} <tspan font-size="11" fill="${C.dim}">${en}</tspan></text><text x="572" y="${y}" text-anchor="end" class="mono" font-size="16" font-weight="700" fill="${col}">${esc(v)}</text></g>`; }).join('\n')}
<text x="572" y="${H - 14}" text-anchor="end" class="mono" font-size="10" fill="${C.dim}">updated ${s.updated} · public data</text>`;
  const css = `.row{animation:in .6s ease-out both}@keyframes in{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
.spin{transform-origin:${cx}px ${cy}px;animation:spin 24s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`;
  return svg(W, H, `GitHub stats: ${s.total} contributions in the last year, ${s.activeDays} active days`, body, css);
}

function languagesCard(s) {
  const W = 600, H = 280, cx = 140, cy = 158, r = 72, circ = 2 * Math.PI * r;
  const total = s.langs.reduce((a, l) => a + l.size, 0) || 1;
  let items = s.langs.slice(0, 5);
  const rest = s.langs.slice(5).reduce((a, l) => a + l.size, 0);
  if (rest > 0) items = [...items, { name: 'Other', color: '#5b6475', size: rest }];
  let off = 0;
  const segs = items.map((l, i) => {
    const len = (l.size / total) * circ, gap = items.length > 1 ? 2 : 0, draw = Math.max(len - gap, 0.5);
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${l.color}" stroke-width="24" stroke-dasharray="${r1(draw)} ${r1(circ)}" stroke-dashoffset="${r1(-off)}" transform="rotate(-90 ${cx} ${cy})"><animate attributeName="stroke-dasharray" values="0 ${r1(circ)};0 ${r1(circ)};${r1(draw)} ${r1(circ)}" keyTimes="0;${(i * 0.08).toFixed(2)};1" dur="1.4s" fill="freeze"/></circle>`;
    off += len; return seg;
  }).join('\n');
  const legend = items.map((l, i) => {
    const y = 92 + i * 31, p = (l.size / total) * 100, bw = Math.max(r1((p / 100) * 120), 2);
    return `<g class="row" style="animation-delay:${0.15 + i * 0.1}s"><rect x="268" y="${y - 11}" width="11" height="11" rx="3" fill="${l.color}"/><text x="288" y="${y}" class="sans" font-size="14" fill="#c9d1d9">${esc(l.name)}</text><rect x="392" y="${y - 8}" width="120" height="6" rx="3" fill="${C.line}"/><rect x="392" y="${y - 8}" width="${bw}" height="6" rx="3" fill="${l.color}"/><text x="572" y="${y}" text-anchor="end" class="mono" font-size="13" fill="${C.sub}">${p.toFixed(1)}%</text></g>`;
  }).join('\n');
  const body = `${panel(W, H, C.violet, C.cyan)}
<text x="28" y="44" class="sans" font-size="18" font-weight="700" fill="${C.text}">常用语言 <tspan class="mono" font-size="13" font-weight="400" fill="${C.dim}">· Top Languages</tspan></text>
${segs}
<text x="${cx}" y="${cy + 2}" text-anchor="middle" class="mono" font-size="32" font-weight="700" fill="${C.text}">${s.langs.length}</text>
<text x="${cx}" y="${cy + 24}" text-anchor="middle" class="sans" font-size="12" fill="${C.sub}">种语言</text>
<text x="${cx}" y="${cy + 39}" text-anchor="middle" class="mono" font-size="10" fill="${C.dim}">languages</text>
${legend}
<text x="572" y="${H - 14}" text-anchor="end" class="mono" font-size="10" fill="${C.dim}">by code size · public non-fork repos</text>`;
  const css = `.row{animation:in .6s ease-out both}@keyframes in{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}`;
  return svg(W, H, `Top languages: ${items.map((l) => l.name).join(', ')}`, body, css);
}

function activityCard(s) {
  const W = 1200, H = 320, L = 70, R = 1150, T = 92, B = 262;
  const weeks = s.weeks, max = Math.max(1, ...weeks.map((w) => w.count));
  const nice = Math.max(4, Math.ceil(max / 4) * 4);
  const pts = weeks.map((w, i) => [r1(L + (i * (R - L)) / Math.max(weeks.length - 1, 1)), r1(B - (w.count / nice) * (B - T))]);
  const clampY = (y) => Math.min(B, Math.max(T - 6, y));
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = 1 / 6;
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) * k)},${r1(clampY(p1[1] + (p2[1] - p0[1]) * k))} ${r1(p2[0] - (p3[0] - p1[0]) * k)},${r1(clampY(p2[1] - (p3[1] - p1[1]) * k))} ${p2[0]},${p2[1]}`;
  }
  const area = `${d} L${R},${B} L${L},${B} Z`;
  const grid = [0, 1, 2, 3, 4].map((g) => { const y = r1(B - (g / 4) * (B - T)); return `<line x1="${L}" y1="${y}" x2="${R}" y2="${y}" stroke="${C.line}" stroke-dasharray="${g ? '3 6' : '0'}"/><text x="${L - 12}" y="${y + 4}" text-anchor="end" class="mono" font-size="11" fill="${C.dim}">${(nice * g) / 4}</text>`; }).join('');
  const months = [];
  let lastM = '';
  weeks.forEach((w, i) => { const m = w.start.slice(5, 7); if (m !== lastM) { lastM = m; if (i > 0 || true) months.push(`<text x="${pts[i][0]}" y="${B + 24}" text-anchor="middle" class="mono" font-size="11" fill="${C.dim}">${Number(m)}月</text>`); } });
  const peakI = weeks.reduce((bi, w, i) => (w.count > weeks[bi].count ? i : bi), 0);
  const [px, py] = pts[peakI];
  const peak = weeks[peakI].count > 0 ? `<circle cx="${px}" cy="${py}" r="10" fill="${C.pink}" opacity=".25" class="pp"/><circle cx="${px}" cy="${py}" r="5" fill="${C.pink}" stroke="#fff" stroke-width="2"/>
<g transform="translate(${Math.min(Math.max(px, L + 60), R - 60)},${py - 22})"><rect x="-58" y="-20" width="116" height="26" rx="13" fill="#1d1533" stroke="${C.pink}" stroke-opacity=".6"/><text x="0" y="-2" text-anchor="middle" class="sans" font-size="12" fill="${C.text}">峰值 Peak · ${weeks[peakI].count}</text></g>` : '';
  const body = `${panel(W, H)}
<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.pink}" stop-opacity=".45"/><stop offset=".6" stop-color="${C.violet}" stop-opacity=".12"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
<clipPath id="reveal"><rect x="${L - 10}" y="0" width="${R - L + 20}" height="${H}"><animate attributeName="width" values="0;${R - L + 20}" dur="2.2s" fill="freeze"/></rect></clipPath></defs>
<text x="28" y="46" class="sans" font-size="20" font-weight="700" fill="${C.text}">贡献趋势 <tspan class="mono" font-size="13" font-weight="400" fill="${C.dim}">· Contribution Activity (weekly)</tspan></text>
<text x="${W - 28}" y="46" text-anchor="end" class="mono" font-size="14" fill="${C.sub}">过去 ${weeks.length} 周 · <tspan fill="${C.pink}" font-weight="700">${s.total}</tspan> contributions</text>
${grid}
<g clip-path="url(#reveal)"><path d="${area}" fill="url(#area)"/><path d="${d}" fill="none" stroke="url(#acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)"/>
${pts.map(([x, y], i) => (weeks[i].count > 0 ? `<circle cx="${x}" cy="${y}" r="2.6" fill="${C.mint}"/>` : '')).join('')}</g>
${peak}
${months.join('')}
<text x="${W - 28}" y="${H - 14}" text-anchor="end" class="mono" font-size="10" fill="${C.dim}">updated ${s.updated} · auto-refreshed by GitHub Actions</text>`;
  const css = `.pp{transform-box:fill-box;transform-origin:center;animation:pp 2s ease-in-out infinite}@keyframes pp{0%,100%{transform:scale(1);opacity:.35}50%{transform:scale(1.8);opacity:0}}`;
  return svg(W, H, `Weekly contribution activity: ${s.total} contributions in the last year`, body, css);
}

// ---------------------------------------------------------------- main
async function main() {
  await mkdir(OUT, { recursive: true });
  const files = { 'hero.svg': hero(), 'terminal.svg': terminal(), 'footer.svg': footer() };
  for (const p of PROJECTS) files[`${p.file}.svg`] = card(p);
  if (TOKEN) {
    const s = summarize(await fetchData());
    files['stats.svg'] = statsCard(s);
    files['languages.svg'] = languagesCard(s);
    files['activity.svg'] = activityCard(s);
    console.log(`data: total=${s.total} activeDays=${s.activeDays} longest=${s.longest} current=${s.current} repos=${s.repos} langs=${s.langs.map((l) => l.name).join('/')}`);
  } else {
    console.warn('GITHUB_TOKEN not set: skipped stats/languages/activity.');
  }
  for (const [name, content] of Object.entries(files)) await writeFile(path.join(OUT, name), content, 'utf8');
  console.log(`wrote ${Object.keys(files).length} files -> ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
