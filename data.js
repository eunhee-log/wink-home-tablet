/* ============================================================
   오늘의 15분 홈스쿨 — 학습 데이터
   · 5·6·7세 × 국어/수학/영어 문제 은행 (각 12문항)
   · 10초 개념 카드 (과목 × 연령)
   · 독서 미니 스토리 (연령별 3편 × 3문항)
   · 검증된 YouTube 영상 (oEmbed 200 / 기존 배포본 재사용)
   ============================================================ */

/* ---------- 인라인 SVG 시각 교구 ---------- */
let __uid = 0;
const uid = (p) => `${p}${++__uid}`;

function tenFrame(n, opts = {}) {
  const add = opts.add || 0;
  const color = opts.color || '#1D4ED8';
  const size = 44, gap = 6, pad = 6;
  let cells = '';
  for (let i = 0; i < 10; i++) {
    const r = Math.floor(i / 5), c = i % 5;
    const x = pad + c * (size + gap), y = pad + r * (size + gap);
    cells += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>`;
    if (i < n) cells += `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="12" fill="${color}"/>`;
    else if (i < n + add) cells += `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="12" fill="none" stroke="${color}" stroke-width="2.2" stroke-dasharray="4 3"/>`;
  }
  const w = pad * 2 + 5 * size + 4 * gap, h = pad * 2 + 2 * size + gap;
  return `<svg class="vis-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${opts.label || ('10칸 판에 ' + n + '개')}">${cells}</svg>`;
}

function dotsRow(n, color = '#1D4ED8', label) {
  const r = 9, g = 10;
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${13 + i * (2 * r + g)}" cy="22" r="${r}" fill="${color}"/>`;
  const w = 13 * 2 + n * (2 * r) + Math.max(0, n - 1) * g;
  return `<svg class="vis-svg" viewBox="0 0 ${w} 44" width="${w}" height="44" role="img" aria-label="${label || ('동그라미 ' + n + '개')}">${s}</svg>`;
}

function compareGroups(a, b, ca = '#1D4ED8', cb = '#B45309') {
  return `<div class="cmp-groups">
    <div class="cmp-g"><span class="cmp-tag" style="color:${ca}">파랑</span>${dotsRow(a, ca, '파랑 동그라미 ' + a + '개')}</div>
    <div class="cmp-g"><span class="cmp-tag" style="color:${cb}">주황</span>${dotsRow(b, cb, '주황 동그라미 ' + b + '개')}</div>
  </div>`;
}

function compareBars(a, b, ca = '#DC2626', cb = '#2563EB') {
  const wa = 60 + a * 18, wb = 60 + b * 18;
  return `<svg class="vis-svg" viewBox="0 0 280 80" width="280" height="80" role="img" aria-label="두 막대 길이 비교">
    <rect x="10" y="14" width="${wa}" height="20" rx="10" fill="${ca}"/>
    <rect x="10" y="48" width="${wb}" height="20" rx="10" fill="${cb}"/>
  </svg>`;
}

function shapeSvg(type, color, size = 56) {
  let inner = '';
  if (type === 'circle') inner = `<circle cx="50" cy="50" r="38" fill="${color}"/>`;
  else if (type === 'triangle') inner = `<polygon points="50,10 91,88 9,88" fill="${color}" stroke-linejoin="round" stroke="${color}" stroke-width="6"/>`;
  else if (type === 'square') inner = `<rect x="13" y="13" width="74" height="74" rx="8" fill="${color}"/>`;
  else if (type === 'star') inner = `<polygon points="50,8 61,38 93,38 67,57 77,90 50,70 23,90 33,57 7,38 39,38" fill="${color}" stroke-linejoin="round" stroke="${color}" stroke-width="4"/>`;
  return `<svg class="vis-svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${type}">${inner}</svg>`;
}

function shapesRow(items, opts = {}) {
  const cell = opts.cell || 66, gap = opts.gap || 10;
  let s = '';
  items.forEach((it, i) => {
    const x = i * (cell + gap);
    if (!it) {
      s += `<rect x="${x + 3}" y="3" width="${cell - 6}" height="${cell - 6}" rx="12" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 5"/>`;
      s += `<text x="${x + cell / 2}" y="${cell / 2 + 8}" text-anchor="middle" font-size="26" font-weight="700" fill="#94A3B8">?</text>`;
    } else {
      s += `<rect x="${x + 1}" y="1" width="${cell - 2}" height="${cell - 2}" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>`;
      const col = typeof it === 'string' ? '#1D4ED8' : it.c;
      const type = typeof it === 'string' ? it : it.t;
      const inner = shapeSvg(type, col, cell - 18);
      s += `<g transform="translate(${x + 9}, 9)">${inner.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    }
  });
  const w = items.length * cell + (items.length - 1) * gap;
  return `<svg class="vis-svg" viewBox="0 0 ${w} ${cell}" width="${Math.min(w, 360)}" height="${Math.min(w, 360) / w * cell}" role="img" aria-label="도형 줄">${s}</svg>`;
}

function splitTree(whole, left, right, opts = {}) {
  const box = (cx, cy, val, strong) => {
    const txt = val === null || val === undefined ? '?' : val;
    return `<rect x="${cx - 27}" y="${cy - 19}" width="54" height="38" rx="9" fill="${val === null || val === undefined ? '#F8FAFC' : '#FFFFFF'}" stroke="${strong ? '#1D4ED8' : '#94A3B8'}" stroke-width="2" ${val === null || val === undefined ? 'stroke-dasharray="5 4"' : ''}/>
      <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="22" font-weight="700" fill="#111827">${txt}</text>`;
  };
  return `<svg class="vis-svg" viewBox="0 0 320 166" width="320" height="166" role="img" aria-label="수 가르기 ${whole}">
    ${box(160, 30, whole, true)}
    <path d="M148 52 L90 96 M172 52 L230 96" stroke="#94A3B8" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${box(72, 118, left)}
    ${box(248, 118, right)}
  </svg>`;
}

function numberLine(start, jump, opts = {}) {
  const min = opts.min || 0, max = opts.max || 20;
  const W = 620, H = 150, L = 34, R = 594, Y = 104;
  const x = (v) => L + (v - min) * (R - L) / (max - min);
  const end = start + jump;
  let s = `<line x1="${L}" y1="${Y}" x2="${R}" y2="${Y}" stroke="#374151" stroke-width="2"/>`;
  for (let v = min; v <= max; v++) {
    const xx = x(v);
    s += `<line x1="${xx}" y1="${Y - 6}" x2="${xx}" y2="${Y + 6}" stroke="#6B7280" stroke-width="1.5"/>`;
    s += `<text x="${xx}" y="${Y + 24}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#4B5563">${v}</text>`;
  }
  const x1 = x(start), x2 = x(end), mid = (x1 + x2) / 2;
  const up = Math.min(62, 26 + Math.abs(x2 - x1) * 0.35);
  const mk = uid('arr');
  s += `<defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1D4ED8"/></marker></defs>`;
  s += `<path d="M${x1} ${Y - 8} Q${mid} ${Y - up} ${x2 - (jump > 0 ? 8 : -8)} ${Y - 8}" fill="none" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round" marker-end="url(#${mk})"/>`;
  s += `<text x="${mid}" y="${Y - up + 2}" text-anchor="middle" font-size="14" font-weight="700" fill="#1D4ED8">${jump > 0 ? '+' : '−'}${Math.abs(jump)}</text>`;
  s += `<circle cx="${x1}" cy="${Y}" r="5.5" fill="#1D4ED8"/>`;
  s += `<rect x="${x(end) - 19}" y="${Y - 46}" width="38" height="26" rx="7" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.5"/>`;
  s += `<text x="${x(end)}" y="${Y - 27}" text-anchor="middle" font-size="16" font-weight="700" fill="#1D4ED8">?</text>`;
  return `<svg class="vis-svg" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="수직선 ${start}에서 ${jump}칸">${s}</svg>`;
}

function groupBlocks(tens, ones) {
  const rodW = 20, rodH = 74, gap = 8;
  let s = '';
  for (let i = 0; i < tens; i++) {
    const x = 10 + i * (rodW + gap);
    s += `<rect x="${x}" y="10" width="${rodW}" height="${rodH}" rx="4" fill="#ECFDF5" stroke="#0F766E" stroke-width="2"/>`;
    for (let k = 1; k < 10; k++) s += `<line x1="${x}" y1="${10 + k * rodH / 10}" x2="${x + rodW}" y2="${10 + k * rodH / 10}" stroke="#0F766E" stroke-width="1.2"/>`;
  }
  const onesX = 10 + tens * (rodW + gap) + 14;
  for (let i = 0; i < ones; i++) {
    const col = i % 5, row = Math.floor(i / 5);
    const x = onesX + col * 24, y = 10 + rodH - 20 - row * 24;
    s += `<rect x="${x}" y="${y}" width="20" height="20" rx="3" fill="#1D4ED8"/>`;
  }
  const w = Math.max(onesX + Math.min(ones, 5) * 24 + 10, 10 + tens * (rodW + gap) + 30);
  return `<svg class="vis-svg" viewBox="0 0 ${w} 96" width="${Math.min(w, 360)}" height="${Math.min(w, 360) / w * 96}" role="img" aria-label="십 묶음 ${tens}개, 낱개 ${ones}개">${s}</svg>`;
}

function clockSvg(h, m, opts = {}) {
  const cx = 80, cy = 80, r = 68;
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#374151" stroke-width="3"/>`;
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * Math.PI / 180;
    const x1 = cx + Math.sin(a) * (r - 8), y1 = cy - Math.cos(a) * (r - 8);
    const x2 = cx + Math.sin(a) * r, y2 = cy - Math.cos(a) * r;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#6B7280" stroke-width="2"/>`;
    const tx = cx + Math.sin(a) * (r - 22), ty = cy - Math.cos(a) * (r - 22) + 4.5;
    s += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="${i % 3 === 0 ? 13.5 : 10.5}" font-weight="${i % 3 === 0 ? 700 : 500}" fill="#374151">${i === 0 ? 12 : i}</text>`;
  }
  if (!opts.blank) {
    const ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180;
    const ma = m * 6 * Math.PI / 180;
    s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(ha) * 34}" y2="${cy - Math.cos(ha) * 34}" stroke="#111827" stroke-width="5.5" stroke-linecap="round" class="clk-hour"/>`;
    s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(ma) * 50}" y2="${cy - Math.cos(ma) * 50}" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="5" fill="#111827"/>`;
  }
  return `<svg class="vis-svg" viewBox="0 0 160 160" width="150" height="150" role="img" aria-label="${opts.blank ? '빈 시계' : (h + '시 ' + (m ? m + '분' : ''))}">${s}</svg>`;
}

/* ---------- 과목 정의 ---------- */
const SUBJECTS = [
  { id: 'k', tab: '국어', name: '한글', full: '국어 · 한글', step: 1, color: '#1D4ED8', soft: '#EFF6FF', line: '#BFDBFE',
    desc: { 5: '통글자 · 그림 보고 낱말 찾기', 6: '공통 글자 · 의성어와 의태어', 7: '낱말 넣기 · 짧은 문장 읽기' },
    today: { 5: '그림 보고 낱말 찾기', 6: '같은 글자 찾기', 7: '빈칸에 말 넣기' },
    meta: '개념 카드 + 5문항', min: 3 },
  { id: 'm', tab: '수학', name: '수학', full: '수학 · 수 감각', step: 2, color: '#0F766E', soft: '#ECFDF5', line: '#A7F3D0',
    desc: { 5: '1~10 세기 · 많고 적음 · 도형', 6: '10 가르기 · 규칙 찾기', 7: '한 자리 덧셈·뺄셈 · 시계' },
    today: { 5: '동그라미 세기', 6: '10 가르기', 7: '더하기 · 시계' },
    meta: '개념 카드 + 5문항', min: 4 },
  { id: 'e', tab: '영어', name: '영어', full: '영어 · 스피킹', step: 3, color: '#B45309', soft: '#FFFBEB', line: '#FDE68A',
    desc: { 5: '과일 · 동물 · 인사 낱말', 6: '색깔 + 물건 말하기', 7: '짧은 회화 문장' },
    today: { 5: '듣고 그림 고르기', 6: '색깔 영어', 7: '영어 대화' },
    meta: '개념 카드 + 5문항', min: 3 },
  { id: 'r', tab: '독서', name: '독서 · 생각', full: '독서 · 생각', step: 4, color: '#6D28D9', soft: '#F5F3FF', line: '#DDD6FE',
    desc: { 5: '짧은 이야기 듣고 3문항', 6: '이야기 속 수와 생활', 7: '이야기 이해와 생각 넓히기' },
    today: { 5: '짧은 이야기', 6: '이야기 속 수 세기', 7: '이야기 생각' },
    meta: '이야기 + 3문항', min: 3 },
];
const SUBJ = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));

/* ---------- 검증된 학습 영상 (oEmbed HTTP 200 확인) ---------- */
const VIDEOS = {
  k: {
    5: { id: 'JsWZ3S_q73E', title: '한글용사 개념원리 송', ch: 'EBS 키즈', len: '0:55', note: '모음의 소리를 노래로 익혀요' },
    6: { id: '5LDNvkpZNXY', title: '한글떼 공부방 · 시옷편', ch: '한글떼', len: '2:03', note: '오늘 배우는 ㅅ 소리를 눈으로 봐요' },
    7: { id: 'J1qJ2mdZVCs', title: '받침 글자 100점 비법', ch: '슈퍼파닉스한글', len: '3:18', note: '받침 있는 낱말을 소리 내어 읽어요' },
  },
  m: {
    5: { id: 'ZWWC2p4Nfy0', title: '넘버블록스 9 · 우리가 간다', ch: '넘버블록스 한국 공식', len: '약 5분', note: '1부터 5까지 세고 크기를 비교해요' },
    6: { id: 'iF1bCWA5P20', title: '넘버블록스 22 · 날아가다!', ch: '넘버블록스 한국 공식', len: '약 5분', note: '10의 보수, 10 가르기를 보여 줘요' },
    7: { id: 'SfI9baLtPBQ', title: '넘버블록스 45 · 다시 숫자 십', ch: '넘버블록스 한국 공식', len: '약 5분', note: '10의 보수와 더하는 순서를 익혀요' },
  },
  e: {
    5: { id: 'BScgKbbxObk', title: 'Alphablocks · A-Z (S1 E1)', ch: 'Alphablocks', len: '3:00', note: '알파벳 소리를 노래로 들어요' },
    6: { id: '-FcJYS-TAZE', title: 'Alphablocks · Cat (S2 E6)', ch: 'Alphablocks', len: '5:00', note: '짧은 영어 낱말을 소리로 만들어요' },
    7: { id: 'Hp4mKHAsQuA', title: 'Oxford Reading Tree · Who Is It?', ch: 'WISDOM SMKA', len: '1:11', note: '짧은 영어 문장을 따라 읽어요' },
  },
  r: {
    5: { id: 'SzmRDghZVtE', title: '춤추는포포 · 하나 둘, 그리고 셋', ch: '그레이트북스', len: '3:37', note: '새 친구를 사귀는 이야기' },
    6: { id: '7EpHdiXX69g', title: '춤추는포포 · 엄마 엉덩이를 찾아라', ch: '그레이트북스', len: '2:46', note: '가족과 함께 읽는 그림책' },
    7: { id: '55uEzdZ8kx4', title: '안녕마음아 · 엉덩이 별에서 온 친구', ch: '냠냠동화', len: '5:31', note: '마음을 이해하는 인성 동화' },
  },
};

/* ---------- 10초 개념 카드 ---------- */
const CONCEPTS = {
  k: {
    5: { title: '그림과 글자가 만나요', key: '그림을 보고 낱말을 통째로 읽어요.',
      body: '그림을 보면 생각나는 낱말을 통째로 읽어요. 자주 보는 낱말부터 소리 내어 따라 해요.',
      ex: '<span class="ex-pic">🍎</span><span class="ex-word"><mark class="hl">사과</mark></span><span class="ex-pic">☂️</span><span class="ex-word"><mark class="hl">우산</mark></span>',
      speak: '그림을 보고 낱말을 통째로 읽어요. 사과, 우산.', lang: 'ko-KR' },
    6: { title: '같은 글자를 찾아요', key: '같은 글자를 찾으면 낱말이 쉬워요.',
      body: '낱말 속에 같은 글자가 들어 있어요. 사과, 사자, 사탕에는 모두 ‘사’가 있어요.',
      ex: '<span class="ex-word"><mark class="hl">사</mark>과</span><span class="ex-dot">·</span><span class="ex-word"><mark class="hl">사</mark>자</span><span class="ex-dot">·</span><span class="ex-word"><mark class="hl">사</mark>탕</span>',
      speak: '사과, 사자, 사탕에는 모두 사가 들어 있어요.', lang: 'ko-KR' },
    7: { title: '낱말을 이어 짧은 문장으로', key: '누가 + 무엇을 해요 = 한 문장!',
      body: '누가 + 무엇을 해요를 이어 말하면 짧은 문장이 돼요. 문장을 소리 내어 읽어 봐요.',
      ex: '<span class="ex-word">고양이가</span><span class="ex-dot">/</span><span class="ex-word">생선을</span><span class="ex-dot">/</span><span class="ex-word">먹어요.</span>',
      speak: '고양이가 생선을 먹어요.', lang: 'ko-KR' },
  },
  m: {
    5: { title: '하나씩 짚으며 세어요', key: '하나씩 짚으면 7은 금방!',
      body: '10칸 판에 하나씩 놓으면 수가 한눈에 보여요. 마지막에 말한 수가 전체 개수예요.',
      ex: tenFrame(7), exText: '7은 5칸을 채우고 2칸 더예요.',
      speak: '하나씩 짚으며 세어 보세요. 일곱 개예요.', lang: 'ko-KR' },
    6: { title: '10은 둘로 나뉘어요', key: '7과 3을 모으면 10이에요.',
      body: '7과 3을 모으면 10이 돼요. 10에서 하나를 빼면 짝이 되는 수가 나와요.',
      ex: splitTree(10, 7, 3), exText: '10 = 7 + 3',
      speak: '칠과 삼을 모으면 십이 돼요.', lang: 'ko-KR' },
    7: { title: '수직선을 뛰어 더해요', key: '오른쪽으로 뛰면 더하기!',
      body: '8에서 5칸 오른쪽으로 뛰면 13이 돼요. 시계는 짧은바늘이 가리키는 숫자가 시예요.',
      ex: numberLine(8, 5, { min: 0, max: 15 }), exText: '8 + 5 = 13',
      speak: '팔에서 다섯 칸 오른쪽으로 뛰면 십삼이 돼요.', lang: 'ko-KR' },
  },
  e: {
    5: { title: '소리 내어 따라 해요', key: 'Apple! 크게 따라 해 봐요.',
      body: '그림을 보고 영어 낱말을 소리 내어 말해요. Apple! 큼직하게 따라 해 봐요.',
      ex: '<span class="ex-word"><mark class="hl">ap</mark>ple</span><span class="ex-dot">·</span><span class="ex-word">사과</span>',
      speak: 'Apple. 사과.', lang: 'en-US' },
    6: { title: '색깔 + 물건으로 말해요', key: 'a red apple — 색을 먼저 말해요.',
      body: '색깔을 앞에 붙여요. a red apple, a blue ball처럼 말해요.',
      ex: '<span class="ex-word">a <mark class="hl">red</mark> apple</span><span class="ex-dot">·</span><span class="ex-word">a <mark class="hl">blue</mark> ball</span>',
      speak: 'A red apple. A blue ball.', lang: 'en-US' },
    7: { title: '짧은 문장으로 대화해요', key: "What's your name? — 이름을 물어봐요.",
      body: '묻고 답하는 짧은 문장을 연습해요. What\'s your name? — My name is Mina.',
      ex: '<span class="ex-word">What\'s your <mark class="hl">name</mark>?</span><span class="ex-dot">→</span><span class="ex-word">My name is <mark class="hl">Mina</mark>.</span>',
      speak: 'What is your name? My name is Mina.', lang: 'en-US' },
  },
};
CONCEPTS.r = null;

/* ---------- 문제 은행 ---------- */
/* q: p 문제 / vis 시각자료 / opts 보기 / ans 정답 인덱스 / hint 힌트 / c 개념어 / sub 보충 / speak 읽기 */
const QB = {
  k: {
    5: [
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🍎</span>', opts: ['사과', '나무', '우산'], ans: 0, hint: '빨갛고 달콤한 과일이에요.', c: '사과', speak: '사과' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🐶</span>', opts: ['고양이', '강아지', '토끼'], ans: 1, hint: '멍멍 하고 짖어요.', c: '강아지', speak: '강아지' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">☂️</span>', opts: ['신발', '모자', '우산'], ans: 2, hint: '비 올 때 머리 위로 펼쳐요.', c: '우산', speak: '우산' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🚌</span>', opts: ['버스', '기차', '자전거'], ans: 0, hint: '사람을 많이 태우고 도로를 달려요.', c: '버스', speak: '버스' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🌙</span>', opts: ['해', '별', '달'], ans: 2, hint: '밤하늘에 둥글게 떠요.', c: '달', speak: '달' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🐟</span>', opts: ['물고기', '새', '개미'], ans: 0, hint: '물속에서 헤엄쳐요.', c: '물고기', speak: '물고기' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🥛</span>', opts: ['주스', '우유', '물'], ans: 1, hint: '하얗고 소가 줘요.', c: '우유', speak: '우유' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🌸</span>', opts: ['나무', '풀', '꽃'], ans: 2, hint: '봄에 예쁘게 피어요.', c: '꽃', speak: '꽃' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🍌</span>', opts: ['바나나', '포도', '딸기'], ans: 0, hint: '노랗고 길쭉해요.', c: '바나나', speak: '바나나' },
      { p: '그림에 맞는 말은?', vis: '<span class="pic-tile">🚂</span>', opts: ['비행기', '기차', '배'], ans: 1, hint: '칙칙폭폭 철길을 달려요.', c: '기차', speak: '기차' },
      { p: '글자를 보고 맞는 그림은?', vis: '<span class="pic-tile word-tile">사과</span>', opts: ['<span class="opt-pic">🍌</span>', '<span class="opt-pic">🍎</span>', '<span class="opt-pic">🍇</span>'], ans: 1, hint: '빨간색 동그란 과일이에요.', c: '사과', speak: '사과' },
      { p: '글자를 보고 맞는 그림은?', vis: '<span class="pic-tile word-tile">우산</span>', opts: ['<span class="opt-pic">👟</span>', '<span class="opt-pic">🐱</span>', '<span class="opt-pic">☂️</span>'], ans: 2, hint: '비 오는 날에 써요.', c: '우산', speak: '우산' },
    ],
    6: [
      { p: '세 낱말에 모두 들어 있는 글자는 무엇일까요?', vis: '<div class="word-row"><span><mark class="hl">사</mark>과</span><span><mark class="hl">사</mark>자</span><span><mark class="hl">사</mark>탕</span></div>', opts: ['사', '아', '자'], ans: 0, hint: '첫소리를 천천히 들어 보세요: 사-과, 사-자, 사-탕', c: "공통 글자 '사'" },
      { p: '세 낱말에 모두 들어 있는 글자는 무엇일까요?', vis: '<div class="word-row"><span><mark class="hl">나</mark>무</span><span><mark class="hl">나</mark>비</span><span><mark class="hl">나</mark>라</span></div>', opts: ['무', '나', '비'], ans: 1, hint: '첫 글자를 소리 내어 읽어 보세요.', c: "공통 글자 '나'" },
      { p: '세 낱말에 모두 들어 있는 글자는 무엇일까요?', vis: '<div class="word-row"><span><mark class="hl">고</mark>기</span><span><mark class="hl">고</mark>양이</span><span><mark class="hl">고</mark>구마</span></div>', opts: ['기', '양', '고'], ans: 2, hint: '고-기, 고-양이, 고-구마', c: "공통 글자 '고'" },
      { p: '세 낱말에 모두 들어 있는 글자는 무엇일까요?', vis: '<div class="word-row"><span><mark class="hl">별</mark></span><span><mark class="hl">별</mark>빛</span><span><mark class="hl">별</mark>님</span></div>', opts: ['별', '빛', '님'], ans: 0, hint: '밤하늘에 반짝이는 그것이에요.', c: "공통 글자 '별'" },
      { p: '세 낱말에 모두 들어 있는 글자는 무엇일까요?', vis: '<div class="word-row"><span><mark class="hl">물</mark></span><span><mark class="hl">물</mark>고기</span><span><mark class="hl">물</mark>약</span></div>', opts: ['고', '약', '물'], ans: 2, hint: '목이 마를 때 마셔요.', c: "공통 글자 '물'" },
      { p: '‘멍멍!’ 하고 짖는 동물은 무엇일까요?', vis: '<span class="pic-tile">🐶</span>', opts: ['개', '고양이', '오리'], ans: 0, hint: '집을 지키는 친구예요.', c: '의성어 멍멍' },
      { p: '‘반짝반짝!’ 하고 빛나는 것은 무엇일까요?', vis: '<span class="pic-tile">✨</span>', opts: ['돌', '별', '풀'], ans: 1, hint: '밤하늘에 있어요.', c: '의태어 반짝반짝' },
      { p: '‘칙칙폭폭!’ 소리를 내며 가는 것은 무엇일까요?', vis: '<span class="pic-tile">🚂</span>', opts: ['기차', '비행기', '자전거'], ans: 0, hint: '철길 위를 달려요.', c: '의성어 칙칙폭폭' },
      { p: '‘음매~’ 하고 우는 동물은 무엇일까요?', vis: '<span class="pic-tile">🐮</span>', opts: ['돼지', '닭', '소'], ans: 2, hint: '우유를 주는 동물이에요.', c: '의성어 음매' },
      { p: '‘콩콩!’ 뛰어오르는 모습을 알맞게 말한 것은?', opts: ['살랑살랑', '콩콩', '졸졸'], ans: 1, hint: '깡충깡충 뛸 때 나는 소리예요.', c: '의태어 콩콩' },
      { p: '빗방울이 ‘톡톡’ 떨어져요. 어울리는 것은 무엇일까요?', vis: '<span class="pic-tile">🌧️</span>', opts: ['비', '눈', '바람'], ans: 0, hint: '우산을 써야 하는 날이에요.', c: '의성어 톡톡' },
      { p: '‘살랑살랑’은 어떤 모습일까요?', opts: ['바람이 부드럽게 부는 모습', '천둥이 크게 치는 모습', '물이 얼음이 되는 모습'], ans: 0, hint: '봄바람이 부는 모습을 떠올려 보세요.', c: '의태어 살랑살랑' },
    ],
    7: [
      { p: '빈칸에 알맞은 낱말을 골라요. <br><b>“고양이가 생선을 ___. ”</b>', opts: ['먹어요', '자요', '날아요'], ans: 0, hint: '고양이가 좋아하는 것을 생각해 보세요.', c: '문장 읽기' },
      { p: '빈칸에 알맞은 낱말을 골라요. <br><b>“친구와 공원에서 ___을 했어요.”</b>', opts: ['놀이', '잠', '국수'], ans: 0, hint: '공원에서 친구와 함께하는 일이에요.', c: '낱말 넣기' },
      { p: '반대말을 골라요. <b>크다 ↔ ?</b>', opts: ['작다', '많다', '길다'], ans: 0, hint: '반대는 몸집이 작은 거예요.', c: '반대말 크다·작다' },
      { p: '반대말을 골라요. <b>높다 ↔ ?</b>', opts: ['넓다', '낮다', '무겁다'], ans: 1, hint: '하늘과 땅을 생각해 보세요.', c: '반대말 높다·낮다' },
      { p: '반대말을 골라요. <b>밝다 ↔ ?</b>', opts: ['어둡다', '시원하다', '빠르다'], ans: 0, hint: '불을 껐을 때의 모습이에요.', c: '반대말 밝다·어둡다' },
      { p: '빈칸에 알맞은 낱말을 골라요. <br><b>“아침에 일어나면 이를 ___.”</b>', opts: ['마셔요', '닦아요', '신어요'], ans: 1, hint: '칫솔과 함께하는 일이에요.', c: '문장 읽기' },
      { p: '빈칸에 알맞은 낱말을 골라요. <br><b>“비가 와서 ___을 썼어요.”</b>', opts: ['우산', '장갑', '모자'], ans: 0, hint: '머리 위로 펼쳐요.', c: '낱말 넣기' },
      { p: '빈칸에 알맞은 낱말을 골라요. <br><b>“여름에는 바다에서 ___을 해요.”</b>', opts: ['눈사람', '수영', '스케이트'], ans: 1, hint: '물속에서 하는 놀이예요.', c: '낱말 넣기' },
      { p: '짧은 글을 읽고 답해요. <br><b>“민수는 아침마다 강아지에게 밥을 줘요.”</b> 누가 밥을 줬나요?', opts: ['민수', '강아지', '엄마'], ans: 0, hint: '‘아침마다’ 앞의 낱말을 찾아보세요.', c: '짧은 글 이해' },
      { p: '다시 읽어요. <br><b>“강아지는 꼬리를 흔들어요.”</b> 강아지는 무엇을 했나요?', opts: ['잠을 잤어요', '꼬리를 흔들었어요', '밖으로 나갔어요'], ans: 1, hint: '‘흔들어요’가 들어 있는 곳을 찾아보세요.', c: '짧은 글 이해' },
      { p: '첫소리가 같은 낱말끼리 짝지어요. <b>사과 — ?</b>', opts: ['사자', '나무', '고기'], ans: 0, hint: '‘사’로 시작하는 낱말이에요.', c: '같은 첫소리' },
      { p: '‘안녕!’은 언제 하는 말일까요?', opts: ['친구를 만났을 때', '잠잘 때', '밥을 먹을 때'], ans: 0, hint: '반가운 마음을 나눌 때 해요.', c: '인사 낱말' },
    ],
  },
  m: {
    5: [
      { p: '파란 동그라미는 몇 개?', vis: tenFrame(7), opts: ['6', '7', '8'], ans: 1, hint: '한 줄에 5칸씩 세어 보세요.', c: '수 세기 7' },
      { p: '파란 동그라미는 몇 개?', vis: tenFrame(5), opts: ['4', '5', '6'], ans: 1, hint: '첫 줄이 가득 찼어요.', c: '수 세기 5' },
      { p: '파란 동그라미는 몇 개?', vis: tenFrame(9), opts: ['9', '8', '10'], ans: 0, hint: '빈칸이 하나 남았어요.', c: '수 세기 9' },
      { p: '어느 쪽이 더 많아?', vis: compareGroups(4, 6), opts: ['<span class="opt-dot" style="background:#1D4ED8"></span>파랑', '<span class="opt-dot" style="background:#B45309"></span>주황', '<span class="opt-dot" style="background:#9CA3AF"></span>똑같아'], ans: 1, hint: '하나씩 짝지어 보고 남는 쪽을 찾아봐.', c: '많고 적음' },
      { p: '어느 막대가 더 길어?', vis: compareBars(10, 4), opts: ['<span class="opt-dot" style="background:#DC2626"></span>빨강', '<span class="opt-dot" style="background:#2563EB"></span>파랑', '<span class="opt-dot" style="background:#9CA3AF"></span>똑같아'], ans: 0, hint: '오른쪽 끝을 비교해 봐.', c: '길이 비교' },
      { p: '동그란 모양은 어느 거야?', opts: [shapeSvg('circle', '#1D4ED8', 70), shapeSvg('triangle', '#0F766E', 70), shapeSvg('square', '#B45309', 70)], ans: 0, hint: '모서리가 없고 둥글어.', c: '도형 동그라미' },
      { p: '세모는 어느 거야?', opts: [shapeSvg('square', '#B45309', 70), shapeSvg('triangle', '#1D4ED8', 70), shapeSvg('circle', '#0F766E', 70)], ans: 1, hint: '뾰족한 꼭짓점이 세 개야.', c: '도형 세모' },
      { p: '네모는 어느 거야?', opts: [shapeSvg('circle', '#0F766E', 70), shapeSvg('triangle', '#B45309', 70), shapeSvg('square', '#1D4ED8', 70)], ans: 2, hint: '꼭짓점이 네 개이고 반듯해.', c: '도형 네모' },
      { p: '동그라미는 모두 몇 개?', vis: tenFrame(5, { add: 2, label: '5개와 2개' }), opts: ['6', '7', '8'], ans: 1, hint: '점이 있는 것과 점선 동그라미를 모두 세어 봐.', c: '더하기 맛보기' },
      { p: '동그라미가 3개인 건 어느 거야?', read: '동그라미가 세 개인 걸 찾아봐.', opts: ['<span class="opt-svg">' + dotsRow(3, '#1D4ED8', '동그라미 3개') + '</span>', '<span class="opt-svg">' + dotsRow(2, '#1D4ED8', '동그라미 2개') + '</span>', '<span class="opt-svg">' + dotsRow(4, '#1D4ED8', '동그라미 4개') + '</span>'], ans: 0, hint: '하나, 둘, 셋 세어 봐.', c: '수와 개수' },
      { p: '6보다 하나 적은 수는?', opts: ['5', '7', '6'], ans: 0, hint: '6에서 하나를 빼.', c: '하나 적은 수' },
      { p: '8보다 하나 많은 수는?', opts: ['7', '9', '10'], ans: 1, hint: '8 다음에 오는 수야.', c: '하나 많은 수' },
    ],
    6: [
      { p: '10은 7과 몇일까요?', vis: splitTree(10, 7, null), opts: ['3', '4', '2'], ans: 0, hint: '7에서 10까지 세어 보세요.', c: '10 가르기 7+3' },
      { p: '10은 6과 몇일까요?', vis: splitTree(10, 6, null), opts: ['5', '4', '3'], ans: 1, hint: '6과 짝이 되어 10이 되는 수예요.', c: '10 가르기 6+4' },
      { p: '10은 8과 몇일까요?', vis: splitTree(10, 8, null), opts: ['2', '3', '1'], ans: 0, hint: '8 다음에 2를 더하면 10이에요.', c: '10 가르기 8+2' },
      { p: '10은 5와 몇일까요?', vis: splitTree(10, 5, null), opts: ['4', '6', '5'], ans: 2, hint: '5와 5를 모으면 10이에요.', c: '10 가르기 5+5' },
      { p: '9는 5와 몇일까요?', vis: splitTree(9, 5, null), opts: ['4', '3', '5'], ans: 0, hint: '5에서 9까지 세어 보세요.', c: '9 가르기 5+4' },
      { p: '8은 3과 몇일까요?', vis: splitTree(8, 3, null), opts: ['4', '5', '6'], ans: 1, hint: '3에서 8까지 세어 보세요.', c: '8 가르기 3+5' },
      { p: '7과 3을 모으면 얼마일까요?', vis: splitTree(null, 7, 3), opts: ['9', '10', '11'], ans: 1, hint: '7, 8, 9, 10 하고 세어 보세요.', c: '10 모으기 7+3' },
      { p: '6과 4를 모으면 얼마일까요?', vis: splitTree(null, 6, 4), opts: ['10', '9', '8'], ans: 0, hint: '6의 짝은 4예요.', c: '10 모으기 6+4' },
      { p: '규칙에 맞는 모양은 무엇일까요?', vis: shapesRow([{ t: 'circle', c: '#1D4ED8' }, { t: 'circle', c: '#B45309' }, { t: 'circle', c: '#1D4ED8' }, { t: 'circle', c: '#B45309' }, null], { cell: 56 }), opts: ['파란 동그라미', '주황 동그라미', '초록 동그라미'], ans: 0, hint: '파랑, 주황, 파랑, 주황 순서예요.', c: 'AB 패턴' },
      { p: '규칙에 맞는 모양은 무엇일까요?', vis: shapesRow([{ t: 'square', c: '#0F766E' }, { t: 'square', c: '#0F766E' }, { t: 'circle', c: '#6D28D9' }, { t: 'square', c: '#0F766E' }, { t: 'square', c: '#0F766E' }, null], { cell: 50 }), opts: ['보라 동그라미', '초록 네모', '보라 네모'], ans: 0, hint: '네모, 네모, 동그라미가 반복돼요.', c: 'AAB 패턴' },
      { p: '규칙에 맞는 수를 골라요. <b>2, 4, 6, 8, ?</b>', opts: ['9', '10', '7'], ans: 1, hint: '하나씩 늘어나는 게 아니에요. 2씩 커져요.', c: '규칙 찾기 +2' },
      { p: '규칙에 맞는 수를 골라요. <b>10, 20, 30, ?</b>', opts: ['40', '31', '50'], ans: 0, hint: '10씩 커지고 있어요.', c: '규칙 찾기 +10' },
    ],
    7: [
      { p: '수직선을 보고 답해요. <b>8 + 5 = ?</b>', vis: numberLine(8, 5, { min: 0, max: 15 }), opts: ['12', '13', '14'], ans: 1, hint: '8에서 다섯 칸 오른쪽으로 뛰어요.', c: '덧셈 8+5' },
      { p: '수직선을 보고 답해요. <b>7 + 6 = ?</b>', vis: numberLine(7, 6, { min: 0, max: 15 }), opts: ['13', '12', '14'], ans: 0, hint: '7에서 여섯 칸 오른쪽으로 뛰어요.', c: '덧셈 7+6' },
      { p: '수직선을 보고 답해요. <b>9 + 4 = ?</b>', vis: numberLine(9, 4, { min: 0, max: 15 }), opts: ['12', '14', '13'], ans: 2, hint: '9에서 네 칸 오른쪽으로 뛰어요.', c: '덧셈 9+4' },
      { p: '수직선을 보고 답해요. <b>15 − 7 = ?</b>', vis: numberLine(15, -7, { min: 0, max: 15 }), opts: ['8', '7', '9'], ans: 0, hint: '15에서 일곱 칸 왼쪽으로 뛰어요.', c: '뺄셈 15-7' },
      { p: '수직선을 보고 답해요. <b>12 − 5 = ?</b>', vis: numberLine(12, -5, { min: 0, max: 15 }), opts: ['6', '7', '8'], ans: 1, hint: '12에서 다섯 칸 왼쪽으로 뛰어요.', c: '뺄셈 12-5' },
      { p: '수직선을 보고 답해요. <b>14 − 6 = ?</b>', vis: numberLine(14, -6, { min: 0, max: 15 }), opts: ['7', '9', '8'], ans: 2, hint: '14에서 여섯 칸 왼쪽으로 뛰어요.', c: '뺄셈 14-6' },
      { p: '십 묶음 1개와 낱개 4개는 모두 몇일까요?', vis: groupBlocks(1, 4), opts: ['14', '4', '11'], ans: 0, hint: '십 묶음은 10이에요. 10과 4를 모아요.', c: '묶어 세기 14' },
      { p: '십 묶음 2개와 낱개 3개는 모두 몇일까요?', vis: groupBlocks(2, 3), opts: ['32', '23', '13'], ans: 1, hint: '십 묶음 두 개는 20이에요.', c: '묶어 세기 23' },
      { p: '시계는 몇 시일까요?', vis: clockSvg(3, 0), opts: ['3시', '12시', '6시'], ans: 0, hint: '짧은바늘이 3을 가리켜요.', c: '시계 정각' },
      { p: '시계는 몇 시 몇 분일까요?', vis: clockSvg(7, 30), opts: ['7시', '8시 30분', '7시 30분'], ans: 2, hint: '긴바늘이 6을 가리키면 30분이에요.', c: '시계 30분' },
      { p: '시계는 몇 시 몇 분일까요?', vis: clockSvg(10, 30), opts: ['10시 30분', '10시', '9시 30분'], ans: 0, hint: '짧은바늘은 10과 11 사이에 있어요.', c: '시계 30분' },
      { p: '사탕이 6개 있었는데 4개를 더 받았어요. 모두 몇 개일까요?', opts: ['9', '10', '11'], ans: 1, hint: '6 + 4를 해요.', c: '더하기 이야기' },
    ],
  },
  e: {
    5: [
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'apple', opts: ['<span class="opt-pic">🍎</span>', '<span class="opt-pic">🍌</span>', '<span class="opt-pic">🐱</span>'], ans: 0, hint: '사과는 apple!', c: 'apple · 사과', speak: 'apple', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'banana', opts: ['<span class="opt-pic">🍎</span>', '<span class="opt-pic">🍌</span>', '<span class="opt-pic">🐶</span>'], ans: 1, hint: '바나나는 banana!', c: 'banana · 바나나', speak: 'banana', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'cat', opts: ['<span class="opt-pic">🐱</span>', '<span class="opt-pic">🐶</span>', '<span class="opt-pic">🦆</span>'], ans: 0, hint: '야옹, cat!', c: 'cat · 고양이', speak: 'cat', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'dog', opts: ['<span class="opt-pic">🐱</span>', '<span class="opt-pic">🐷</span>', '<span class="opt-pic">🐶</span>'], ans: 2, hint: '멍멍, dog!', c: 'dog · 강아지', speak: 'dog', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'grapes', opts: ['<span class="opt-pic">🍇</span>', '<span class="opt-pic">🍎</span>', '<span class="opt-pic">🥛</span>'], ans: 0, hint: '포도는 grapes!', c: 'grapes · 포도', speak: 'grapes', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'milk', opts: ['<span class="opt-pic">💧</span>', '<span class="opt-pic">🥛</span>', '<span class="opt-pic">🧃</span>'], ans: 1, hint: '우유는 milk!', c: 'milk · 우유', speak: 'milk', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'rabbit', opts: ['<span class="opt-pic">🐻</span>', '<span class="opt-pic">🐸</span>', '<span class="opt-pic">🐰</span>'], ans: 2, hint: '토끼는 rabbit!', c: 'rabbit · 토끼', speak: 'rabbit', lang: 'en-US' },
      { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'frog', opts: ['<span class="opt-pic">🐸</span>', '<span class="opt-pic">🐟</span>', '<span class="opt-pic">🐦</span>'], ans: 0, hint: '개구리는 frog!', c: 'frog · 개구리', speak: 'frog', lang: 'en-US' },
      { p: '그림에 맞는 영어 낱말은?', vis: '<span class="pic-tile">🍎</span>', opts: ['apple', 'banana', 'cat'], ans: 0, hint: '빨간 과일, apple!', c: 'apple · 사과', speak: 'apple', lang: 'en-US' },
      { p: '그림에 맞는 영어 낱말은?', vis: '<span class="pic-tile">🐱</span>', opts: ['dog', 'cat', 'duck'], ans: 1, hint: '야옹, cat!', c: 'cat · 고양이', speak: 'cat', lang: 'en-US' },
      { p: '만났을 때 하는 인사는?', read: '만났을 때 하는 인사는? Hello, Bye, Sorry.', opts: ['Hello', 'Bye', 'Sorry'], ans: 0, hint: '반가울 때, Hello!', c: 'hello · 안녕', speak: 'Hello', lang: 'en-US' },
      { p: '고마울 때 하는 말은?', read: '고마울 때 하는 말은? Hello, Thank you, Excuse me.', opts: ['Hello', 'Thank you', 'Excuse me'], ans: 1, hint: '고마워는 Thank you!', c: 'thank you · 고마워', speak: 'Thank you', lang: 'en-US' },
    ],
    6: [
      { p: '빨간 사과를 영어로 말하면?', vis: '<span class="pic-tile">🍎</span>', opts: ['a blue apple', 'a red apple', 'a red banana'], ans: 1, hint: '빨간색 = red', c: 'a red apple', speak: 'a red apple', lang: 'en-US' },
      { p: '파란 공을 영어로 말하면?', vis: '<span class="pic-tile">🔵</span>', opts: ['a blue ball', 'a red ball', 'a blue box'], ans: 0, hint: '파란색 = blue', c: 'a blue ball', speak: 'a blue ball', lang: 'en-US' },
      { p: '노란 별을 영어로 말하면?', vis: '<span class="pic-tile">⭐</span>', opts: ['a red star', 'a yellow sun', 'a yellow star'], ans: 2, hint: '노란색 = yellow', c: 'a yellow star', speak: 'a yellow star', lang: 'en-US' },
      { p: '초록 개구리를 영어로 말하면?', vis: '<span class="pic-tile">🐸</span>', opts: ['a green frog', 'a blue frog', 'a green fish'], ans: 0, hint: '초록색 = green', c: 'a green frog', speak: 'a green frog', lang: 'en-US' },
      { p: '‘The sun is ___.’ 빈칸에 알맞은 색깔은?', vis: '<span class="pic-tile">☀️</span>', opts: ['yellow', 'blue', 'green'], ans: 0, hint: '해는 노란색이에요.', c: 'yellow · 노란', speak: 'The sun is yellow.', lang: 'en-US' },
      { p: '‘The grapes are ___.’ 빈칸에 알맞은 색깔은?', vis: '<span class="pic-tile">🍇</span>', opts: ['red', 'purple', 'white'], ans: 1, hint: '포도는 보라색이에요.', c: 'purple · 보라', speak: 'The grapes are purple.', lang: 'en-US' },
      { p: '‘The snow is ___.’ 빈칸에 알맞은 색깔은?', vis: '<span class="pic-tile">❄️</span>', opts: ['black', 'pink', 'white'], ans: 2, hint: '눈은 하얀색이에요.', c: 'white · 하얀', speak: 'The snow is white.', lang: 'en-US' },
      { p: '‘The bear is ___.’ 빈칸에 알맞은 색깔은?', vis: '<span class="pic-tile">🐻</span>', opts: ['brown', 'blue', 'green'], ans: 0, hint: '곰은 갈색이에요.', c: 'brown · 갈색', speak: 'The bear is brown.', lang: 'en-US' },
      { p: '‘The pig is ___.’ 빈칸에 알맞은 색깔은?', vis: '<span class="pic-tile">🐷</span>', opts: ['purple', 'pink', 'orange'], ans: 1, hint: '돼지는 분홍색이에요.', c: 'pink · 분홍', speak: 'The pig is pink.', lang: 'en-US' },
      { p: '‘The flower is ___.’ (보라색 꽃) 알맞은 말은?', vis: '<span class="pic-tile">🪻</span>', opts: ['purple', 'white', 'yellow'], ans: 0, hint: '보라색 = purple', c: 'a purple flower', speak: 'a purple flower', lang: 'en-US' },
      { p: '소리를 듣고 알맞은 그림을 골라요.', speak: 'a blue ball', lang: 'en-US', opts: ['<span class="opt-pic">🔴</span>', '<span class="opt-pic">🔵</span>', '<span class="opt-pic">🟢</span>'], ans: 1, hint: 'blue는 파란색이에요.', c: 'a blue ball 듣기' },
      { p: '소리를 듣고 알맞은 그림을 골라요.', speak: 'a green frog', lang: 'en-US', opts: ['<span class="opt-pic">🐸</span>', '<span class="opt-pic">🐱</span>', '<span class="opt-pic">🐷</span>'], ans: 0, hint: 'green frog!', c: 'a green frog 듣기' },
    ],
    7: [
      { p: '‘What\'s your name?’라고 물으면 어떻게 답할까요?', opts: ['My name is Mina.', 'I\'m seven.', 'It\'s a cat.'], ans: 0, hint: '이름을 묻는 말이에요.', c: "What's your name?", speak: 'What is your name?', lang: 'en-US' },
      { p: '‘How old are you?’라고 물으면 어떻게 답할까요?', opts: ['My name is Mina.', 'I\'m seven.', 'I\'m fine.'], ans: 1, hint: '나이를 묻는 말이에요.', c: 'How old are you?', speak: 'How old are you?', lang: 'en-US' },
      { p: '‘How are you?’라고 물으면 어떻게 답할까요?', opts: ['I\'m fine, thank you.', 'It\'s a dog.', 'I\'m seven.'], ans: 0, hint: '기분을 묻는 말이에요.', c: 'How are you?', speak: 'How are you?', lang: 'en-US' },
      { p: '‘What\'s this?’ (🐱) — 알맞은 대답은?', vis: '<span class="pic-tile">🐱</span>', opts: ['It\'s a hat.', 'It\'s a cat.', 'I like apples.'], ans: 1, hint: '고양이를 가리키고 있어요.', c: "It's a cat.", speak: 'What is this? It is a cat.', lang: 'en-US' },
      { p: '‘Do you like apples?’ — 알맞은 대답은?', vis: '<span class="pic-tile">🍎</span>', opts: ['Yes, I do.', 'I\'m fine.', 'It\'s red.'], ans: 0, hint: '좋아한다고 답해 보세요.', c: 'Do you like ~?', speak: 'Do you like apples? Yes, I do.', lang: 'en-US' },
      { p: '‘Thank you!’라고 말했을 때 대답은?', opts: ['You\'re welcome.', 'Hello!', 'I\'m sorry.'], ans: 0, hint: '천만에요!', c: "You're welcome.", speak: 'Thank you. You are welcome.', lang: 'en-US' },
      { p: '‘I\'m sorry.’라고 말했을 때 대답은?', opts: ['Thank you.', 'That\'s okay.', 'Good night.'], ans: 1, hint: '괜찮다고 말해 줘요.', c: "That's okay.", speak: 'I am sorry. That is okay.', lang: 'en-US' },
      { p: '‘Nice to meet you.’라고 말했을 때 대답은?', opts: ['Nice to meet you, too.', 'See you tomorrow.', 'I\'m hungry.'], ans: 0, hint: '‘나도 만나서 반가워요’를 골라요.', c: 'Nice to meet you', speak: 'Nice to meet you. Nice to meet you, too.', lang: 'en-US' },
      { p: '‘What color is it?’ (🔴) — 알맞은 대답은?', vis: '<span class="pic-tile">🔴</span>', opts: ['It\'s a red.', 'It\'s red.', 'It\'s ten.'], ans: 1, hint: '색깔만 말해요. a를 붙이지 않아요.', c: "It's red.", speak: 'What color is it? It is red.', lang: 'en-US' },
      { p: '‘How many apples?’ (🍎🍎🍎) — 알맞은 대답은?', vis: '<span class="pic-tile">🍎🍎🍎</span>', opts: ['Three apples.', 'I\'m three.', 'It\'s an apple.'], ans: 0, hint: '개수를 말해요.', c: 'How many ~?', speak: 'How many apples? Three apples.', lang: 'en-US' },
      { p: '‘Can I have some water?’ — 알맞은 대답은?', opts: ['Sure, here you are.', 'Nice to meet you.', 'It\'s a cat.'], ans: 0, hint: '물을 건네줄 때 하는 말이에요.', c: 'here you are', speak: 'Can I have some water? Sure, here you are.', lang: 'en-US' },
      { p: '‘See you tomorrow!’라고 말했을 때 대답은?', opts: ['See you!', 'Good morning!', 'Thank you.'], ans: 0, hint: '내일 또 만나요!', c: 'See you', speak: 'See you tomorrow! See you!', lang: 'en-US' },
    ],
  },
};

/* ---------- 독서 미니 스토리 ---------- */
const STORIES = {
  5: [
    { id: 's5-1', title: '토끼의 당근 밭', emoji: '🥕',
      text: ['토끼가 당근 밭에 갔어요.', '당근을 하나, 둘, 셋 셌어요.', '친구 다람쥐에게 두 개를 나눠 줬어요.', '둘은 웃으며 함께 먹었어요.'],
      summary: '토끼가 당근을 세고 친구와 나누어 먹는 이야기',
      qs: [
        { p: '토끼가 밭에서 무엇을 셌나요?', opts: ['당근', '사과', '감자'], ans: 0, hint: '밭에 있는 주황색 채소예요.', c: '이야기 이해 · 당근' },
        { p: '토끼는 친구에게 몇 개를 나눠 줬나요?', opts: ['한 개', '두 개', '세 개'], ans: 1, hint: '“두→개” 소리를 찾아보세요.', c: '이야기 이해 · 수' },
        { p: '둘은 함께 먹고 기분이 어땠을까요?', opts: ['즐거웠어요', '화가 났어요', '슬펐어요'], ans: 0, hint: '“웃으며”를 떠올려 보세요.', c: '이야기 이해 · 마음' },
      ],
      parent: '오늘 간식은 몇 개인지 함께 세어 보고, 하나를 나눠 주면 몇 개가 남는지 물어보세요.' },
    { id: 's5-2', title: '비 오는 날의 노란 우산', emoji: '☂️',
      text: ['하늘이 어두워지고 비가 내렸어요.', '민지는 노란 우산을 챙겼어요.', '길에서 우산 없는 친구를 만났어요.', '민지는 친구와 우산을 함께 썼어요.'],
      summary: '비 오는 날 친구와 우산을 함께 쓴 이야기',
      qs: [
        { p: '민지가 챙긴 우산은 무슨 색인가요?', opts: ['노란색', '빨간색', '파란색'], ans: 0, hint: '제목을 다시 읽어 보세요.', c: '이야기 이해 · 색깔' },
        { p: '민지는 누구와 우산을 함께 썼나요?', opts: ['선생님', '우산 없는 친구', '엄마'], ans: 1, hint: '길에서 만난 사람이에요.', c: '이야기 이해 · 인물' },
        { p: '민지는 어떤 마음을 가졌을까요?', opts: ['배려심이 많아요', '심심해해요', '무서워해요'], ans: 0, hint: '친구를 생각한 행동이에요.', c: '이야기 이해 · 마음' },
      ],
      parent: '오늘 하루 동안 친구에게 어떤 친절을 했는지 한 가지 물어보세요.' },
    { id: 's5-3', title: '달님과 별', emoji: '🌙',
      text: ['밤이 되었어요.', '하늘에 둥근 달이 떴어요.', '별들이 반짝반짝 달 옆에 모였어요.', '아기는 창문 너머로 달님에게 인사를 했어요.'],
      summary: '밤하늘의 달과 별을 바라보는 이야기',
      qs: [
        { p: '밤하늘에 뜬 것은 무엇인가요?', opts: ['해', '달', '무지개'], ans: 1, hint: '둥글고 밤에 떠요.', c: '이야기 이해 · 달' },
        { p: '별들은 어떻게 빛났나요?', opts: ['반짝반짝', '시끌시끌', '조용조용'], ans: 0, hint: '소리를 흉내 낸 말이에요.', c: '이야기 이해 · 의태어' },
        { p: '아기는 어디로 달님을 보았나요?', opts: ['창문 너머', '현관문', '나무 위'], ans: 0, hint: '“아기는 ___로” 부분을 찾아보세요.', c: '이야기 이해 · 장소' },
      ],
      parent: '오늘 밤 창밖을 함께 보며 달과 별이 몇 개 보이는지 세어 보세요.' },
  ],
  6: [
    { id: 's6-1', title: '흰 씨앗 하나', emoji: '🌱',
      text: ['민우는 운동장에서 작은 씨앗을 주웠어요.', '씨앗을 화분에 심고 매일 물을 줬어요.', '일주일 뒤, 새싹이 쏙 올라왔어요.', '민우는 새싹에게 매일 아침 인사를 했어요.'],
      summary: '씨앗을 심고 매일 돌보아 새싹을 키운 이야기',
      qs: [
        { p: '민우가 운동장에서 주운 것은 무엇인가요?', opts: ['씨앗', '열매', '잎사귀'], ans: 0, hint: '화분에 심은 것이에요.', c: '이야기 이해 · 씨앗' },
        { p: '민우는 씨앗에게 무엇을 줬나요?', opts: ['비료', '물', '노래'], ans: 1, hint: '매일 화분에 준 것이에요.', c: '이야기 이해 · 물' },
        { p: '일주일 뒤 일어난 일은 무엇인가요?', opts: ['새싹이 쏙 올라왔어요', '꽃이 크게 폈어요', '씨앗이 사라졌어요'], ans: 0, hint: '“일주일 뒤” 문장을 다시 읽어요.', c: '이야기 이해 · 결과' },
      ],
      parent: '집에 있는 콩이나 씨앗을 함께 심어 보고, 며칠 뒤 어떻게 변하는지 물어보세요.' },
    { id: 's6-2', title: '늦잠 잔 고양이', emoji: '🐱',
      text: ['고양이 모모는 자는 것을 좋아했어요.', '어느 날 해가 벌써 높이 떴어요.', '모모는 놀라서 벌떡 일어났어요.', '그런데 시계를 보니 아직 아침 여덟 시였어요.'],
      summary: '해가 높이 떠서 놀란 고양이 모모의 아침',
      qs: [
        { p: '모모가 좋아하는 것은 무엇인가요?', opts: ['자는 것', '노래하는 것', '수영하는 것'], ans: 0, hint: '첫 문장을 다시 읽어 보세요.', c: '이야기 이해 · 고양이' },
        { p: '모모가 일어났을 때 시계는 몇 시였나요?', opts: ['일곱 시', '여덟 시', '여덟 시 반'], ans: 1, hint: '마지막 문장을 찾아보세요.', c: '이야기 이해 · 시계' },
        { p: '모모는 왜 벌떡 일어났나요?', opts: ['해가 높이 떠서', '배가 고파서', '친구가 와서'], ans: 0, hint: '두 번째 문장을 떠올려 보세요.', c: '이야기 이해 · 까닭' },
      ],
      parent: '내일 아침 몇 시에 일어났는지 아이와 함께 시계를 보며 이야기해 보세요.' },
    { id: 's6-3', title: '생일 케이크의 촛불', emoji: '🎂',
      text: ['지우의 생일이었어요.', '케이크 위에는 촛불이 세 개 있었어요.', '친구들이 둘 더 꽂아 주었어요.', '지우는 촛불을 세며 소원을 빌었어요.'],
      summary: '생일 케이크에 촛불을 더 꽂아 세어 본 이야기',
      qs: [
        { p: '처음 케이크 위에 있던 촛불은 몇 개인가요?', opts: ['두 개', '세 개', '네 개'], ans: 1, hint: '두 번째 문장을 찾아보세요.', c: '이야기 이해 · 수' },
        { p: '친구들이 촛불을 몇 개 더 꽂았나요?', opts: ['한 개', '두 개', '세 개'], ans: 1, hint: '“둘 더”라고 했어요.', c: '이야기 이해 · 더하기' },
        { p: '모두 몇 개의 촛불이 되었나요?', opts: ['다섯 개', '세 개', '두 개'], ans: 0, hint: '3 + 2를 해요.', c: '이야기 이해 · 합' },
      ],
      parent: '식탁에 있는 숟가락을 세어 보고, 두 개를 더하면 몇 개가 되는지 물어보세요.' },
  ],
  7: [
    { id: 's7-1', title: '도토리를 나눈 다람쥐', emoji: '🐿️',
      text: ['다람쥐는 가을 동안 도토리를 열두 개 모았어요.', '겨울이 오자 친구가 배가 고프다고 했어요.', '다람쥐는 도토리를 반으로 나누어 다섯 개를 주었어요.', '둘은 따뜻한 굴에서 겨울을 났어요.'],
      summary: '모은 도토리를 친구와 나눈 다람쥐 이야기',
      qs: [
        { p: '다람쥐가 모은 도토리는 모두 몇 개인가요?', opts: ['열두 개', '다섯 개', '일곱 개'], ans: 0, hint: '첫 문장을 다시 읽어 보세요.', c: '이야기 이해 · 수' },
        { p: '친구에게 준 도토리는 몇 개인가요?', opts: ['일곱 개', '다섯 개', '열두 개'], ans: 1, hint: '세 번째 문장을 찾아보세요.', c: '이야기 이해 · 뺄셈' },
        { p: '다람쥐에게 남은 도토리는 몇 개일까요?', opts: ['여덟 개', '일곱 개', '다섯 개'], ans: 1, hint: '12 − 5를 해요.', c: '이야기 이해 · 계산' },
      ],
      parent: '오늘 과일이 모두 몇 개인지 세고, 가족에게 나눠 주면 몇 개가 남는지 물어보세요.' },
    { id: 's7-2', title: '느린 달팽이의 여행', emoji: '🐌',
      text: ['달팽이는 아침 일곱 시에 집을 나섰어요.', '해님을 따라 천천히, 천천히 기어갔어요.', '정오가 되었을 때 드디어 연못에 도착했어요.', '달팽이는 물을 보며 웃었어요.'],
      summary: '아침부터 정오까지 연못으로 간 달팽이 이야기',
      qs: [
        { p: '달팽이가 집을 나선 시각은 언제인가요?', opts: ['아침 일곱 시', '아침 여덟 시', '낮 열두 시'], ans: 0, hint: '첫 문장을 찾아보세요.', c: '이야기 이해 · 시각' },
        { p: '연못에 도착한 시각은 언제인가요?', opts: ['아침 일곱 시', '낮 열두 시', '저녁 일곱 시'], ans: 1, hint: '“정오”는 낮 열두 시예요.', c: '이야기 이해 · 시각' },
        { p: '달팽이는 어떻게 여행했나요?', opts: ['빠르게 달렸어요', '천천히 기어갔어요', '날아갔어요'], ans: 1, hint: '두 번째 문장을 떠올려 보세요.', c: '이야기 이해 · 모습' },
      ],
      parent: '지금 시계가 몇 시인지 함께 읽고, 한 시간 뒤는 몇 시인지 물어보세요.' },
    { id: 's7-3', title: '도서관의 잃어버린 책', emoji: '📚',
      text: ['도서관에서 책 한 권이 사라졌어요.', '아이들은 책을 찾아 서가를 하나씩 살펴보았어요.', '책은 가방 속에 꽂혀 있던 것을 동생이 발견했어요.', '아이들은 책을 제자리에 돌려놓았어요.'],
      summary: '사라진 도서관 책을 함께 찾아 제자리에 둔 이야기',
      qs: [
        { p: '사라진 책은 어디에서 발견되었나요?', opts: ['가방 속', '서가 아래', '교실 책상'], ans: 0, hint: '세 번째 문장을 찾아보세요.', c: '이야기 이해 · 장소' },
        { p: '책을 발견한 사람은 누구인가요?', opts: ['선생님', '동생', '사서'], ans: 1, hint: '“발견했어요” 앞의 낱말을 봐요.', c: '이야기 이해 · 인물' },
        { p: '아이들은 책을 어떻게 했나요?', opts: ['집에 가져갔어요', '제자리에 돌려놓았어요', '새로 샀어요'], ans: 1, hint: '마지막 문장을 다시 읽어요.', c: '이야기 이해 · 행동' },
      ],
      parent: '오늘 읽은 책을 어디에 두었는지 아이와 함께 책장을 정리하며 물어보세요.' },
  ],
};

/* ---------- 워크지 보조 데이터 ---------- */
const COMMON_ROWS = [
  { words: ['사과', '사자', '사탕'], letter: '사' },
  { words: ['나무', '나비', '나라'], letter: '나' },
  { words: ['고기', '고양이', '고구마'], letter: '고' },
  { words: ['별', '별빛', '별님'], letter: '별' },
];
const TRACE_SENTENCES = {
  5: ['사과', '나무', '우산', '강아지'],
  6: ['사과', '사자', '사탕', '나비'],
  7: ['고양이가 생선을 먹어요.', '비가 와서 우산을 썼어요.', '아침에 일어나면 이를 닦아요.'],
};
const EN_WORDS = {
  5: [
    { en: 'apple', ko: '사과', pr: '[애플]' },
    { en: 'banana', ko: '바나나', pr: '[버내너]' },
    { en: 'cat', ko: '고양이', pr: '[캣]' },
    { en: 'dog', ko: '강아지', pr: '[도그]' },
  ],
  6: [
    { en: 'a red apple', ko: '빨간 사과', pr: '[어 레드 애플]' },
    { en: 'a blue ball', ko: '파란 공', pr: '[어 블루 볼]' },
    { en: 'a yellow star', ko: '노란 별', pr: '[어 옐로우 스타]' },
    { en: 'a green frog', ko: '초록 개구리', pr: '[어 그린 프록]' },
  ],
  7: [
    { en: 'What\'s your name?', ko: '이름이 뭐니?', pr: '[왓츠 유어 네임]' },
    { en: 'My name is Mina.', ko: '내 이름은 미나야.', pr: '[마이 네임 이즈 미나]' },
    { en: 'Nice to meet you.', ko: '만나서 반가워.', pr: '[나이스 투 미트 유]' },
    { en: 'Thank you!', ko: '고마워!', pr: '[땡큐]' },
  ],
};


/* ---------- 1분 레벨 테스트 — 과목별 2문항 적응형 (그림·소리 중심) ---------- */
const DIAG = {
  k: {
    mid:  { p: '무슨 말일까?', read: '잘 들어 봐.', en: '우산', lang: 'ko-KR', opts: ['<span class="opt-pic">👟</span>', '<span class="opt-pic">🐱</span>', '<span class="opt-pic">☂️</span>'], ans: 2, hint: '비 올 때 쓰는 거야.', c: '우산 듣기' },
    hard: { p: '고양이가 생선을 ___', read: '고양이가 생선을 뭐라고 할까? 먹어요, 자요, 날아요.', vis: '<span class="diag-pic">🐱🐟</span>', opts: ['먹어요', '자요', '날아요'], ans: 0, hint: '고양이는 생선을 좋아해.', c: '문장 넣기' },
    easy: { p: '이게 뭐야?', read: '그림에 맞는 낱말을 찾아봐. 사과, 나무, 우산.', vis: '<span class="pic-tile">🍎</span>', opts: ['사과', '나무', '우산'], ans: 0, hint: '빨갛고 달콤해.', c: '낱말' },
  },
  m: {
    mid:  { p: '10은 7과 몇일까?', read: '열은 칠과 몇일까? 이, 삼, 사.', vis: splitTree(10, 7, null), opts: ['2', '3', '4'], ans: 1, hint: '7에서 3 더 가면 10!', c: '10 가르기' },
    hard: { p: '8에서 5칸 뛰면 몇일까?', read: '여덟에서 다섯 칸 오른쪽으로 뛰면 몇일까? 열둘, 열셋, 열넷.', vis: numberLine(8, 5, { min: 0, max: 15 }), opts: ['12', '13', '14'], ans: 1, hint: '8 다음에 다섯 칸!', c: '덧셈' },
    easy: { p: '파란 동그라미는 몇 개?', read: '파란 동그라미는 몇 개일까? 셋, 넷, 다섯.', vis: dotsRow(4, '#1D4ED8', '파란 동그라미 4개'), opts: ['3', '4', '5'], ans: 1, hint: '하나, 둘, 셋, 넷!', c: '수 세기' },
  },
  e: {
    mid:  { p: '잘 들어 봐. 무슨 색일까?', read: '잘 들어 봐.', en: 'a blue ball', lang: 'en-US', opts: ['<span class="opt-pic">🔴</span>', '<span class="opt-pic">🔵</span>', '<span class="opt-pic">🟢</span>'], ans: 1, hint: 'blue는 파란색!', c: 'a blue ball 듣기' },
    hard: { p: "What's your name?", read: '이름을 물어봐.', en: "What's your name?", lang: 'en-US', opts: ['My name is Mina.', 'I am seven.', 'It is a cat.'], ans: 0, hint: '이름을 물어봤어.', c: "What's your name?" },
    easy: { p: '잘 들어 봐. 무슨 그림일까?', read: '잘 들어 봐.', en: 'apple', lang: 'en-US', opts: ['<span class="opt-pic">🍎</span>', '<span class="opt-pic">🍌</span>', '<span class="opt-pic">🐱</span>'], ans: 0, hint: '사과는 apple!', c: 'apple 듣기' },
  },
};

/* ---------- 파생 인덱스 ---------- */
const QINDEX = {}; // id -> {q, subject, age}
Object.keys(QB).forEach(sid => {
  Object.keys(QB[sid]).forEach(age => {
    QB[sid][age].forEach((q, i) => {
      q.id = `q-${sid}${age}-${i + 1}`;
      QINDEX[q.id] = { q, subject: sid, age: Number(age) };
    });
  });
});
Object.keys(STORIES).forEach(age => {
  STORIES[age].forEach((st, si) => {
    st.qs.forEach((q, qi) => {
      q.id = `q-r${age}-${si + 1}-${qi + 1}`;
      QINDEX[q.id] = { q, subject: 'r', age: Number(age), story: st };
    });
  });
});

function storyQuestions(story, age) {
  return story.qs.map((q, qi) => ({
    id: q.id, p: q.p, opts: q.opts, ans: q.ans, hint: q.hint, c: q.c, speak: null, lang: null,
    subject: 'r', age: Number(age),
  }));
}

function getWrongQuestion(item) {
  const hit = QINDEX[item.id];
  if (hit) return hit;
  return null;
}


/* ============================================================
   v3 — 읽어 주는 그림책 삽화 시스템
   장면 = { theme, label, actors:[[이모지,x,y,크기]...], decor:[...], extra:'<svg…>' }
   ============================================================ */
const SCENE_THEMES = {
  day:     { top:'#E8F2FF', bot:'#F8FBFF', ground:'#CDE7C1', ground2:'#B9DDAE', orb:'#FFD966', ink:'#111827' },
  sunset:  { top:'#FFE6C7', bot:'#FFF7EC', ground:'#E8D0A4', ground2:'#DCC08D', orb:'#FFB05C', ink:'#111827' },
  morning: { top:'#E3F0FF', bot:'#FFF6E6', ground:'#CFE6C4', ground2:'#BADDAE', orb:'#FFCB66', ink:'#111827' },
  night:   { top:'#1E2A46', bot:'#34426E', ground:'#232E4E', ground2:'#1B2440', orb:'#F5F2DF', ink:'#E5E7EB' },
  rain:    { top:'#D6DFEA', bot:'#EDF2F7', ground:'#B9CDC1', ground2:'#A5BFB0', orb:'#C7D2DF', ink:'#111827' },
  snow:    { top:'#D9E9FA', bot:'#F8FCFF', ground:'#FFFFFF', ground2:'#E3EEF9', orb:'#F0F4F8', ink:'#111827' },
  forest:  { top:'#E2F4E6', bot:'#F5FBF2', ground:'#BCE1AA', ground2:'#A6D592', orb:'#FFD966', ink:'#111827' },
  sea:     { top:'#D6EFFF', bot:'#F3FBFF', ground:'#B6E2F5', ground2:'#9BD5EF', orb:'#FFD966', ink:'#111827' },
  cloud:   { top:'#DCE9FF', bot:'#FFFFFF', ground:'#F4F8FF', ground2:'#E5EEFF', orb:'#FFE08A', ink:'#111827' },
  bakery:  { top:'#FFEED6', bot:'#FFFAF2', ground:'#F1D8B2', ground2:'#E8C797', orb:'#FFC66D', ink:'#111827' },
  indoor:  { top:'#FFF6E6', bot:'#FFFCF6', ground:'#EEDFC9', ground2:'#E4D0B4', orb:'#FFE08A', ink:'#111827' },
  autumn:  { top:'#FCE8CF', bot:'#FFF8F0', ground:'#E8C89A', ground2:'#DAB278', orb:'#FFC46B', ink:'#111827' },
  library: { top:'#EEEAFF', bot:'#FAF8FF', ground:'#D6CDF1', ground2:'#C4BAE6', orb:'#FFE08A', ink:'#111827' },
};
const SCENE_STARS = [[90,60,7],[180,110,5],[300,50,6],[400,120,4],[520,70,7],[620,40,5],[700,130,4],[760,70,6],[250,150,4],[470,170,4]];
function sceneStars(ink) {
  return SCENE_STARS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FDE68A" opacity=".9"/>`).join('');
}
function sceneClouds() {
  return `<g fill="#FFFFFF" opacity=".92"><ellipse cx="150" cy="90" rx="70" ry="26"/><ellipse cx="205" cy="76" rx="48" ry="24"/><ellipse cx="100" cy="78" rx="40" ry="20"/></g>
    <g fill="#FFFFFF" opacity=".75"><ellipse cx="600" cy="140" rx="58" ry="20"/><ellipse cx="648" cy="130" rx="40" ry="18"/></g>`;
}
function sceneRainDrops() {
  let s = '<g stroke="#93A7BD" stroke-width="5" stroke-linecap="round" opacity=".75">';
  for (let i = 0; i < 22; i++) { const x = 40 + (i * 137) % 740, y = 30 + (i * 71) % 220; s += `<line x1="${x}" y1="${y}" x2="${x - 10}" y2="${y + 26}"/>`; }
  return s + '</g>';
}
function scenePoly(x, y, w, color) { return `<g fill="${color}"><circle cx="${x}" cy="${y}" r="${w}" /><circle cx="${x + w * 0.9}" cy="${y - w * 0.25}" r="${w * 0.8}" /><circle cx="${x + w * 1.7}" cy="${y}" r="${w * 0.7}" /><rect x="${x - w}" y="${y}" width="${w * 3.4}" height="${w * 0.6}" rx="${w * 0.2}"/></g>`; }
function umbrellaG(x, y, w, color = '#FACC15') {
  const h = w * 0.52;
  return `<g><path d="M${x - w} ${y} Q${x} ${y - h * 1.5} ${x + w} ${y} Q${x + w * 0.66} ${y - h * 0.22} ${x + w * 0.33} ${y} Q${x} ${y - h * 0.22} ${x - w * 0.33} ${y} Q${x - w * 0.66} ${y - h * 0.22} ${x - w} ${y} Z" fill="${color}" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${x} ${y} Q${x} ${y + h * 0.5} ${x} ${y + h * 1.5}" stroke="#78350F" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M${x} ${y + h * 1.5} q0 18 -16 18" stroke="#78350F" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
}
function clockG(cx, cy, r, h, m, ink = '#111827') {
  const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180, ma = m * 6 * Math.PI / 180;
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${r * 0.8}" fill="none" stroke="#E6E8EC" stroke-width="2"/>
    ${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return `<circle cx="${cx + Math.sin(a) * r * 0.68}" cy="${cy - Math.cos(a) * r * 0.68}" r="3.5" fill="${ink}"/>`; }).join('')}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(ha) * r * 0.46}" y2="${cy - Math.cos(ha) * r * 0.46}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(ma) * r * 0.64}" y2="${cy - Math.cos(ma) * r * 0.64}" stroke="#1D4ED8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="${ink}"/></g>`;
}
function flamesG(cx, cy, n, gap = 46) {
  let s = '';
  const x0 = cx - ((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap;
    s += `<rect x="${x - 5}" y="${cy}" width="10" height="34" rx="3" fill="${i % 2 ? '#93C5FD' : '#FCA5A5'}"/>`;
    s += `<ellipse cx="${x}" cy="${cy - 10}" rx="8" ry="13" fill="#F59E0B"/><ellipse cx="${x}" cy="${cy - 6}" rx="4" ry="7" fill="#FDE68A"/>`;
  }
  return `<g>${s}</g>`;
}
function numBubble(x, y, n, color = '#1D4ED8') {
  return `<g><circle cx="${x}" cy="${y}" r="24" fill="#FFFFFF" stroke="${color}" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="800" fill="${color}" font-family="Pretendard,sans-serif">${n}</text></g>`;
}
function shelfG(x, y, w, h, gapAt = -1) {
  const cols = 9, cw = (w - 24) / cols; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FFFFFF" stroke="#C7BCE8" stroke-width="3"/>`;
  const rows = 3, rh = (h - 16) / rows;
  for (let r = 0; r < rows; r++) {
    const by = y + 12 + r * rh;
    for (let c = 0; c < cols; c++) {
      if (r === 0 && gapAt >= 0 && c === gapAt) continue;
      const bh = rh * (0.62 + ((c * 7 + r * 3) % 5) * 0.06), bw = cw * 0.72;
      const col = ['#93C5FD', '#FCA5A5', '#FCD34D', '#86EFAC', '#C4B5FD', '#FDBA74'][(c + r * 2) % 6];
      s += `<rect x="${(x + 12 + c * cw + cw * 0.14).toFixed(1)}" y="${(by + rh - bh - 8).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${col}"/>`;
    }
    if (r === 0 && gapAt >= 0) s += `<rect x="${(x + 12 + gapAt * cw + 2).toFixed(1)}" y="${(by + 4).toFixed(1)}" width="${(cw - 4).toFixed(1)}" height="${(rh - 16).toFixed(1)}" rx="5" fill="none" stroke="#6D28D9" stroke-width="3" stroke-dasharray="6 5"/>`;
    s += `<rect x="${x + 6}" y="${by + rh - 8}" width="${w - 12}" height="6" rx="3" fill="#DDD6FE"/>`;
  }
  return s;
}
function moonG(x, y, r) {
  return `<g><circle cx="${x}" cy="${y}" r="${(r * 1.28).toFixed(1)}" fill="#FDE68A" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FEF3C7" stroke="#FCD34D" stroke-width="4"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.2).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#FDE68A"/><circle cx="${(x + r * 0.28).toFixed(1)}" cy="${(y + r * 0.22).toFixed(1)}" r="${(r * 0.12).toFixed(1)}" fill="#FDE68A"/><circle cx="${(x + r * 0.05).toFixed(1)}" cy="${(y - r * 0.42).toFixed(1)}" r="${(r * 0.08).toFixed(1)}" fill="#FDE68A"/></g>`;
}
function sceneSVG(spec) {
  if (!spec) return '';
  const t = SCENE_THEMES[spec.theme] || SCENE_THEMES.day;
  const gid = uid('scg');
  const orb = spec.orb || [t.orb, 668, 96, 46];
  const dark = spec.theme === 'night';
  let s = `<svg class="sc-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${(spec.label || '이야기 그림').replace(/"/g, '')}">`;
  s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.top}"/><stop offset="1" stop-color="${t.bot}"/></linearGradient></defs>`;
  s += `<rect width="800" height="450" fill="url(#${gid})"/>`;
  if (dark) s += sceneStars();
  if (spec.theme === 'day' || spec.theme === 'morning' || spec.theme === 'forest' || spec.theme === 'sea' || spec.theme === 'cloud' || spec.theme === 'bakery') s += sceneClouds();
  if (spec.theme === 'rain') s += `<g fill="#B8C4D4"><ellipse cx="150" cy="86" rx="84" ry="30"/><ellipse cx="215" cy="68" rx="54" ry="26"/><ellipse cx="88" cy="72" rx="46" ry="22"/></g><g fill="#C6D0DD" opacity=".8"><ellipse cx="610" cy="110" rx="70" ry="24"/><ellipse cx="668" cy="98" rx="44" ry="20"/></g>` + sceneRainDrops();
  if (spec.theme === 'snow') { for (let i = 0; i < 26; i++) { const x = 30 + (i * 173) % 750, y = 24 + (i * 97) % 250; s += `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#FFFFFF" opacity=".95"/>`; } }
  if (spec.theme === 'autumn') { for (let i = 0; i < 10; i++) { const x = 60 + (i * 163) % 700, y = 40 + (i * 59) % 200; s += `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="${['#FCA5A5', '#FDBA74', '#FCD34D'][i % 3]}" transform="rotate(${i * 33} ${x} ${y})" opacity=".85"/>`; } }
  if (orb && spec.theme !== 'rain') {
    const [oc, ox, oy, orr] = orb;
    s += `<circle cx="${ox}" cy="${oy}" r="${orr * 1.55}" fill="${oc}" opacity=".18"/><circle cx="${ox}" cy="${oy}" r="${orr}" fill="${oc}"/>`;
    if (spec.theme === 'day' || spec.theme === 'morning') s += `<g stroke="${oc}" stroke-width="7" stroke-linecap="round" opacity=".8">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r1 = Math.PI * a / 180; return `<line x1="${ox + Math.cos(r1) * (orr + 12)}" y1="${oy + Math.sin(r1) * (orr + 12)}" x2="${ox + Math.cos(r1) * (orr + 28)}" y2="${oy + Math.sin(r1) * (orr + 28)}"/>`; }).join('')}</g>`;
  }
  // 바닥 언덕
  s += `<path d="M0 360 Q200 315 400 352 T800 338 L800 450 L0 450 Z" fill="${t.ground2}" opacity=".9"/>`;
  s += `<path d="M0 392 Q220 356 440 390 T800 384 L800 450 L0 450 Z" fill="${t.ground}"/>`;
  if (spec.extra) s += spec.extra;
  (spec.decor || []).forEach(d => {
    const [e, x, y, sz] = d;
    s += `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle" dominant-baseline="auto">${e}</text>`;
  });
  (spec.actors || []).forEach(a => {
    const [e, x, y, sz] = a;
    s += `<ellipse cx="${x}" cy="${y + sz * 0.04}" rx="${sz * 0.34}" ry="${sz * 0.06}" fill="#111827" opacity=".08"/>`;
    s += `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle">${e}</text>`;
  });
  return s + '</svg>';
}

function acornsRow(x0, y0, cols, rows, gap, sz) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(['🌰', x0 + c * gap, y0 + r * gap, sz]);
  return out;
}

/* 장면 데이터 — 기존 9편 스토리 × 4쪽 */
const BOOK_SCENES = {
  's5-1': [
    { theme: 'day', label: '토끼가 당근 밭에 갔어요', actors: [['🐰', 400, 350, 190]], decor: [['🥕', 150, 395, 74], ['🥕', 232, 402, 62], ['🥕', 588, 398, 72], ['🥕', 662, 390, 60], ['🌼', 104, 424, 40], ['🌼', 706, 422, 40]] },
    { theme: 'day', label: '당근을 하나, 둘, 셋 셌어요', actors: [['🐰', 240, 360, 190]], decor: [['🥕', 470, 360, 100], ['🥕', 580, 360, 100], ['🥕', 690, 360, 100]], extra: numBubble(470, 200, 1) + numBubble(580, 200, 2) + numBubble(690, 200, 3) },
    { theme: 'day', label: '다람쥐에게 두 개를 나눠 줬어요', actors: [['🐰', 210, 360, 190], ['🐿️', 590, 360, 150]], decor: [['🥕', 370, 356, 78], ['🥕', 450, 356, 78]] },
    { theme: 'day', label: '둘은 웃으며 함께 먹었어요', actors: [['🐰', 270, 362, 190], ['🐿️', 540, 362, 150]], decor: [['🥕', 405, 392, 64], ['💛', 402, 150, 56]] },
  ],
  's5-2': [
    { theme: 'rain', label: '하늘이 어두워지고 비가 내렸어요', extra: `<ellipse cx="400" cy="410" rx="120" ry="16" fill="#9FC3D8" opacity=".55"/><ellipse cx="580" cy="420" rx="70" ry="10" fill="#9FC3D8" opacity=".45"/>` },
    { theme: 'rain', label: '민지는 노란 우산을 챙겼어요', actors: [['👧', 400, 368, 190]], decor: [], extra: umbrellaG(400, 205, 180) },
    { theme: 'rain', label: '길에서 우산 없는 친구를 만났어요', actors: [['👧', 250, 372, 180], ['😟', 590, 372, 150]], decor: [['💧', 590, 200, 52], ['💧', 640, 250, 40]], extra: umbrellaG(250, 215, 160) },
    { theme: 'rain', label: '민지는 친구와 우산을 함께 썼어요', actors: [['👧', 320, 378, 180], ['🧒', 500, 378, 170]], decor: [['💛', 410, 130, 48]], extra: umbrellaG(410, 200, 230) },
  ],
  's5-3': [
    { theme: 'night', label: '밤이 되었어요', actors: [], extra: `<path d="M0 400 L120 330 L220 392 L330 344 L470 398 L600 350 L720 396 L800 356 L800 450 L0 450 Z" fill="#1B2440"/>` },
    { theme: 'night', label: '하늘에 둥근 달이 떴어요', actors: [], decor: [['✨', 250, 170, 44], ['✨', 560, 210, 40]], extra: moonG(400, 240, 104) },
    { theme: 'night', label: '별들이 반짝반짝 달 옆에 모였어요', actors: [], decor: [['⭐', 250, 240, 62], ['⭐', 330, 330, 46], ['⭐', 190, 340, 44], ['✨', 630, 190, 46], ['⭐', 640, 320, 40]], extra: moonG(500, 250, 96) },
    { theme: 'night', label: '아기는 창문 너머로 달님에게 인사를 했어요', actors: [['👶', 320, 372, 170]], decor: [['👋', 420, 250, 52]], extra: `<rect x="470" y="120" width="290" height="260" rx="18" fill="none" stroke="#E5E7EB" stroke-width="10" opacity=".8"/><line x1="615" y1="120" x2="615" y2="380" stroke="#E5E7EB" stroke-width="8" opacity=".8"/><line x1="470" y1="250" x2="760" y2="250" stroke="#E5E7EB" stroke-width="8" opacity=".8"/>` + moonG(620, 180, 56) },
  ],
  's6-1': [
    { theme: 'day', label: '민우는 운동장에서 작은 씨앗을 주웠어요', actors: [['👦', 300, 362, 190]], decor: [['⚽', 600, 404, 70], ['🌰', 440, 412, 46]] },
    { theme: 'day', label: '씨앗을 화분에 심고 매일 물을 줬어요', actors: [['👦', 260, 362, 190], ['🪴', 570, 372, 170]], decor: [['💧', 470, 230, 52], ['💧', 505, 292, 42]] },
    { theme: 'day', label: '일주일 뒤, 새싹이 쏙 올라왔어요', actors: [['🪴', 400, 360, 230]], decor: [['✨', 280, 210, 52], ['✨', 530, 232, 46]] },
    { theme: 'morning', label: '민우는 새싹에게 매일 아침 인사를 했어요', actors: [['👦', 280, 368, 190], ['🪴', 570, 372, 170]], decor: [['👋', 380, 250, 50]] },
  ],
  's6-2': [
    { theme: 'indoor', label: '고양이 모모는 자는 것을 좋아했어요', actors: [['🐱', 400, 350, 190]], decor: [['💤', 560, 190, 66]], extra: `<ellipse cx="400" cy="392" rx="170" ry="34" fill="#E6D3B8"/><ellipse cx="400" cy="386" rx="150" ry="28" fill="#F5EBDD"/>` },
    { theme: 'day', label: '어느 날 해가 벌써 높이 떴어요', actors: [], decor: [], extra: `<circle cx="400" cy="190" r="120" fill="#FFD966"/><g stroke="#FFD966" stroke-width="10" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r1 = Math.PI * a / 180; return `<line x1="${400 + Math.cos(r1) * 140}" y1="${190 + Math.sin(r1) * 140}" x2="${400 + Math.cos(r1) * 172}" y2="${190 + Math.sin(r1) * 172}"/>`; }).join('')}</g>` },
    { theme: 'indoor', label: '모모는 놀라서 벌떡 일어났어요', actors: [['🐱', 350, 356, 200]], decor: [['❗', 560, 240, 90], ['💨', 190, 300, 70]] },
    { theme: 'indoor', label: '그런데 시계를 보니 아직 아침 여덟 시였어요', actors: [['🐱', 280, 366, 180]], decor: [], extra: clockG(590, 250, 96, 8, 0) },
  ],
  's6-3': [
    { theme: 'indoor', label: '지우의 생일이었어요', actors: [['🎂', 400, 362, 200]], decor: [['🎈', 190, 300, 84], ['🎈', 610, 290, 84], ['🎉', 640, 170, 62]], extra: `<g>${[0, 1, 2, 3, 4, 5].map(i => `<polygon points="${90 + i * 110},30 ${150 + i * 110},30 ${120 + i * 110},74" fill="${['#93C5FD', '#FCA5A5', '#FCD34D', '#86EFAC', '#C4B5FD', '#FDBA74'][i]}"/>`).join('')}</g><line x1="60" y1="30" x2="740" y2="30" stroke="#94A3B8" stroke-width="4"/>` },
    { theme: 'indoor', label: '케이크 위에는 촛불이 세 개 있었어요', actors: [['🎂', 400, 382, 190]], decor: [], extra: flamesG(400, 176, 3) },
    { theme: 'indoor', label: '친구들이 둘 더 꽂아 주었어요', actors: [['🎂', 380, 388, 180], ['🧒', 640, 368, 150]], decor: [['➕', 560, 220, 48]], extra: flamesG(380, 186, 5) },
    { theme: 'indoor', label: '지우는 촛불을 세며 소원을 빌었어요', actors: [['👧', 250, 368, 180], ['🎂', 490, 388, 180]], decor: [['🌟', 380, 170, 50]], extra: flamesG(490, 190, 5) },
  ],
  's7-1': [
    { theme: 'autumn', label: '다람쥐는 가을 동안 도토리를 열두 개 모았어요', actors: [['🐿️', 250, 366, 190]], decor: acornsRow(440, 220, 4, 3, 64, 48) },
    { theme: 'snow', label: '겨울이 오자 친구가 배가 고프다고 했어요', actors: [['🐿️', 280, 368, 180], ['🐿️', 560, 368, 150]], decor: [['❄️', 170, 140, 54], ['❄️', 650, 120, 54]], extra: `<text x="560" y="190" font-size="54" text-anchor="middle">🥺</text>` },
    { theme: 'snow', label: '다람쥐는 도토리를 반으로 나누어 다섯 개를 주었어요', actors: [['🐿️', 230, 372, 180], ['🐿️', 590, 372, 150]], decor: acornsRow(350, 350, 3, 2, 42, 40), extra: `<text x="400" y="300" font-size="34" text-anchor="middle" font-weight="800" fill="#1D4ED8" font-family="Pretendard,sans-serif">5개</text>` },
    { theme: 'snow', label: '둘은 따뜻한 굴에서 겨울을 났어요', actors: [['🐿️', 330, 376, 176], ['🐿️', 470, 376, 140]], decor: [['💛', 400, 190, 52], ['❄️', 680, 130, 52]], extra: `<path d="M200 400 Q400 300 600 400 Z" fill="#8B6B4A"/>` },
  ],
  's7-2': [
    { theme: 'sunset', label: '달팽이는 아침 일곱 시에 집을 나섰어요', actors: [['🐌', 280, 382, 160]], decor: [['🏠', 120, 330, 100]], extra: clockG(600, 220, 88, 7, 0) },
    { theme: 'day', label: '해님을 따라 천천히, 천천히 기어갔어요', actors: [['🐌', 340, 388, 160]], decor: [['🌼', 220, 420, 44], ['🌼', 600, 426, 44]], extra: `<path d="M120 400 Q300 360 480 400 T760 380" fill="none" stroke="#B45309" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round" opacity=".5"/>` },
    { theme: 'day', label: '정오가 되었을 때 드디어 연못에 도착했어요', actors: [['🐌', 270, 388, 160]], decor: [['🪷', 590, 386, 56]], extra: `<ellipse cx="560" cy="404" rx="160" ry="40" fill="#93C5FD"/><ellipse cx="560" cy="398" rx="120" ry="26" fill="#BFDBFE"/>` + clockG(650, 160, 74, 12, 0) },
    { theme: 'day', label: '달팽이는 물을 보며 웃었어요', actors: [['🐌', 360, 380, 170]], decor: [['💧', 540, 268, 64], ['🌼', 220, 424, 44], ['😊', 560, 350, 70]], extra: `<ellipse cx="600" cy="414" rx="140" ry="30" fill="#93C5FD"/>` },
  ],
  's7-3': [
    { theme: 'library', label: '도서관에서 책 한 권이 사라졌어요', actors: [], decor: [], extra: shelfG(90, 120, 620, 270, 4) },
    { theme: 'library', label: '아이들은 책을 찾아 서가를 하나씩 살펴보았어요', actors: [['👦', 250, 382, 170], ['👧', 560, 382, 160]], decor: [], extra: shelfG(70, 60, 660, 250, -1) },
    { theme: 'library', label: '책은 가방 속에 꽂혀 있던 것을 동생이 발견했어요', actors: [['🧒', 210, 376, 170], ['🎒', 460, 368, 200]], decor: [['📕', 560, 250, 84], ['❗', 620, 170, 56]] },
    { theme: 'library', label: '아이들은 책을 제자리에 돌려놓았어요', actors: [['👦', 210, 380, 170], ['👧', 590, 380, 160]], decor: [], extra: shelfG(290, 70, 220, 250, -1) + `<text x="400" y="420" font-size="56" text-anchor="middle">✅</text>` },
  ],
};

/* 3D 파스텔 그림책 삽화 — 9편 대표 장면 (960×540 webp, 글자 0자) */
const BOOK_ART = {
  's5-1': 'assets/story3d/s5-1.webp',
  's5-2': 'assets/story3d/s5-2.webp',
  's5-3': 'assets/story3d/s5-3.webp',
  's6-1': 'assets/story3d/s6-1.webp',
  's6-2': 'assets/story3d/s6-2.webp',
  's6-3': 'assets/story3d/s6-3.webp',
  's7-1': 'assets/story3d/s7-1.webp',
  's7-2': 'assets/story3d/s7-2.webp',
  's7-3': 'assets/story3d/s7-3.webp',
};

/* ============================================================
   원어민 영어 — 듣기 & 따라 하기
   ============================================================ */
const NATIVE_EN = {
  5: [
    { en: 'apple', ko: '사과', hint: '애플', e: '🍎' },
    { en: 'banana', ko: '바나나', hint: '버내너', e: '🍌' },
    { en: 'cat', ko: '고양이', hint: '캣', e: '🐱' },
    { en: 'dog', ko: '강아지', hint: '도그', e: '🐶' },
    { en: 'Hello!', ko: '안녕!', hint: '헬로', e: '👋' },
    { en: 'Thank you', ko: '고마워', hint: '땡큐', e: '🙏' },
  ],
  6: [
    { en: 'a red apple', ko: '빨간 사과', hint: '어 레드 애플', e: '🍎' },
    { en: 'a blue ball', ko: '파란 공', hint: '어 블루 볼', e: '🔵' },
    { en: 'a yellow star', ko: '노란 별', hint: '어 옐로우 스타', e: '⭐' },
    { en: 'a green frog', ko: '초록 개구리', hint: '어 그린 프록', e: '🐸' },
    { en: 'I like apples.', ko: '사과를 좋아해요.', hint: '아이 라이크 애플즈', e: '😋' },
    { en: 'It is big.', ko: '커요.', hint: '잇 이즈 빅', e: '🐘' },
  ],
  7: [
    { en: "What's your name?", ko: '이름이 뭐니?', hint: '왓츠 유어 네임', e: '🙋' },
    { en: 'My name is Mina.', ko: '내 이름은 미나야.', hint: '마이 네임 이즈 미나', e: '😊' },
    { en: 'Nice to meet you.', ko: '만나서 반가워.', hint: '나이스 투 미트 유', e: '🤝' },
    { en: 'Thank you!', ko: '고마워!', hint: '땡큐', e: '🙏' },
    { en: 'Can I have some water?', ko: '물 좀 주세요.', hint: '캔 아이 해브 썸 워터', e: '💧' },
    { en: 'See you tomorrow!', ko: '내일 봐!', hint: '씨 유 투모로우', e: '👋' },
  ],
};

/* 원어민 영상 — 전부 YouTube oEmbed HTTP 200 확인 (2026-12-24) */
const NATIVE_VIDEOS = {
  art: {
    key: 'art', label: '원어민 미술', icon: '🎨', sub: '영어로 듣고 따라 그려요 · Art for Kids Hub 공식 채널',
    items: [
      { id: 'UW6H5dAPuhY', title: 'How To Draw A Cute Ice Cream Cone', ch: 'Art for Kids Hub', len: '3:33', note: '동그란 아이스크림 콘을 따라 그려요' },
      { id: 'SYI_hnqyH_8', title: 'How To Draw A Baby Elephant', ch: 'Art for Kids Hub', len: '8:24', note: '아기 코끼리를 따라 그려요' },
      { id: 'r6cJl89axqY', title: 'How To Draw A Cute Unicorn', ch: 'Art for Kids Hub', len: '11:18', note: '유니콘을 차근차근 그려요' },
    ],
  },
  musical: {
    key: 'musical', label: '원어민 뮤지컬', icon: '🎵', sub: '영어 노래와 동작으로 몸을 움직여요 · Super Simple Songs · Pinkfong',
    items: [
      { id: 'RuqvGiZi0qg', title: 'Head Shoulders Knees And Toes | Noodle & Pals', ch: 'Super Simple Songs - Kids Songs', len: '1:45', note: '머리·어깨·무릎·발을 영어로' },
      { id: 'l4WNrvVjiTw', title: "If You're Happy | Kids Song", ch: 'Super Simple Songs - Kids Songs', len: '2:03', note: '행복하면 손뼉을 짝짝' },
      { id: 'XqZsoesa55w', title: 'Baby Shark Dance', ch: 'Baby Shark - Pinkfong Kids’ Songs & Stories', len: '2:16', note: '오리지널 베이비 샤크 율동' },
    ],
  },
  read: {
    key: 'read', label: '원어민 책 읽기', icon: '📖', sub: 'ORT · 노부영 · 알파블록스 원어민 영상',
    items: [
      { id: 'Hp4mKHAsQuA', title: 'Oxford Reading Tree · Who Is It?', ch: 'WISDOM SMKA', len: '1:11', note: 'ORT 1단계 그림책 읽기' },
      { id: 'f13aaTam3Lg', title: 'Brown Bear, Brown Bear, What Do You See?', ch: 'MovingStories', len: '2:13', note: '노부영 베스트 그림책' },
      { id: 'BScgKbbxObk', title: 'Alphablocks · A-Z (S1 E1)', ch: 'Alphablocks', len: '3:00', note: '알파벳 소리를 노래로' },
    ],
  },
};

/* ============================================================
   생각 놀이 — 스도쿠 · 바둑 · 체스 · 내가 만드는 이야기
   ============================================================ */
const SUDOKU_SYMBOLS = {
  pic: ['🍎', '🍌', '🍇', '🍓'],
  num: ['1', '2', '3', '4'],
};

/* 미니 바둑 — 잡기 퍼즐 3단계 (5×5) : [행, 열] 0부터 */
const GO_PUZZLES = [
  { black: [[0, 1], [1, 0], [1, 2]], white: [[1, 1]], answer: [2, 1], tip: '흰 돌의 마지막 빈 칸을 막아요' },
  { black: [[0, 1], [0, 3]], white: [[0, 2]], answer: [1, 2], tip: '위쪽 가장자리 흰 돌을 둘러싸요' },
  { black: [[0, 0], [0, 2], [1, 0], [2, 1]], white: [[0, 1], [1, 1]], answer: [1, 2], tip: '붙어 있는 흰 돌 두 개를 한 번에 잡아요' },
];

/* 미니 체스 — 말 움직이기 퍼즐 4단계 (5×5) : [행, 열] */
const CHESS_PUZZLES = [
  { piece: 'rook', glyph: '♜', name: '룩', how: '가로·세로로 쭉!', start: [4, 0], stars: [[4, 4], [0, 4]], rocks: [[1, 2]], tip: '룩은 가로와 세로로 원하는 만큼 움직여요' },
  { piece: 'bishop', glyph: '♝', name: '비숍', how: '대각선으로 쭉!', start: [4, 0], stars: [[2, 2], [0, 4]], rocks: [[3, 3], [1, 1]], tip: '비숍은 대각선으로만 움직여요' },
  { piece: 'knight', glyph: '♞', name: '나이트', how: 'L자로 폴짝!', start: [4, 0], stars: [[2, 1], [0, 2]], rocks: [[3, 3]], tip: '나이트는 한 칸 옆으로 두 칸 위대각으로 뛰어요' },
  { piece: 'king', glyph: '♚', name: '킹', how: '한 칸씩 조심조심!', start: [4, 0], stars: [[3, 1], [2, 2]], rocks: [[3, 0], [2, 1]], tip: '킹은 주위 여덟 칸 중 한 칸만 움직여요' },
];

/* 내가 만드는 이야기 — 선택지 */
const MYSTORY_OPTS = {
  hero: [
    { id: 'rabbit', e: '🐰', label: '아기 토끼', who: '아기 토끼가', with_: '아기 토끼와' },
    { id: 'cat', e: '🐱', label: '고양이', who: '고양이가', with_: '고양이와' },
    { id: 'dino', e: '🦖', label: '작은 공룡', who: '작은 공룡이', with_: '작은 공룡과' },
    { id: 'robot', e: '🤖', label: '로봇 친구', who: '로봇 친구가', with_: '로봇 친구와' },
  ],
  place: [
    { id: 'forest', e: '🌳', label: '초록 숲', where: '초록 숲에', theme: 'forest' },
    { id: 'sea', e: '🌊', label: '반짝 바다', where: '반짝 바다에', theme: 'sea' },
    { id: 'cloud', e: '☁️', label: '구름 위', where: '구름 위에', theme: 'cloud' },
    { id: 'bakery', e: '🥐', label: '달콤 빵집', where: '달콤 빵집에', theme: 'bakery' },
  ],
  item: [
    { id: 'umbrella', e: '☂️', label: '무지개 우산', obj: '무지개 우산을' },
    { id: 'key', e: '🗝️', label: '반짝 열쇠', obj: '반짝 열쇠를' },
    { id: 'plane', e: '✈️', label: '종이 비행기', obj: '종이 비행기를' },
    { id: 'musicbox', e: '🎵', label: '음악 상자', obj: '음악 상자를' },
  ],
  ending: [
    { id: 'share', e: '🤝', label: '다 같이 나눠요', line3: (h, it) => `${h.who} 친구에게 ${it.obj} 함께 나눴어요.`, line4: '함께 웃으니 기분이 정말 좋았어요.', mate: '🧒' },
    { id: 'friend', e: '👋', label: '새 친구를 만나요', line3: (h, it) => `${h.who} ${it.obj} 나눠 주고 새 친구를 만났어요.`, line4: '새 친구와 손잡고 또 놀기로 했어요.', mate: '👧' },
    { id: 'home', e: '🏠', label: '집으로 돌아가요', line3: (h, it) => `${h.who} ${it.obj} 안고 집으로 돌아왔어요.`, line4: '따뜻한 집에서 오늘 이야기를 생각했어요.', mate: '🏠' },
  ],
};
const MYSTORY_STEPS = [
  { key: 'hero', kick: '1 / 4 · 주인공', q: '누가 나올까요?', sub: '그림을 눌러 주인공을 골라요' },
  { key: 'place', kick: '2 / 4 · 장소', q: '어디에 갈까요?', sub: '어떤 곳에서 이야기가 펼쳐질까요?' },
  { key: 'item', kick: '3 / 4 · 특별한 물건', q: '무엇이 나올까요?', sub: '이야기 속 특별한 물건을 골라요' },
  { key: 'ending', kick: '4 / 4 · 결말', q: '이야기는 어떻게 끝날까요?', sub: '마지막 장면을 골라요' },
];
const DIARY_MOODS = [
  { id: 'happy', e: '😊', label: '행복', say: '오늘은 행복했어요' },
  { id: 'excited', e: '🤩', label: '신남', say: '오늘은 정말 신났어요' },
  { id: 'curious', e: '🤔', label: '궁금', say: '오늘은 궁금한 게 많았어요' },
  { id: 'sleepy', e: '😪', label: '졸림', say: '오늘은 조금 졸렸어요' },
];

function myStoryFind(group, id) { return (MYSTORY_OPTS[group] || []).find(x => x.id === id) || MYSTORY_OPTS[group][0]; }
function buildStoryPages(sel) {
  const h = myStoryFind('hero', sel.hero), p = myStoryFind('place', sel.place), it = myStoryFind('item', sel.item), en = myStoryFind('ending', sel.ending);
  return [
    `${h.who} ${p.where} 갔어요.`,
    `그곳에서 ${it.obj} 찾았어요.`,
    en.line3(h, it),
    en.line4,
  ];
}
function myStoryScene(sel, pi) {
  const h = myStoryFind('hero', sel.hero), p = myStoryFind('place', sel.place), it = myStoryFind('item', sel.item), en = myStoryFind('ending', sel.ending);
  const d = p.e, theme = p.theme;
  if (pi === 0) return { theme, label: `${h.label}가 ${p.label}에 갔어요`, actors: [[h.e, 400, 350, 200]], decor: [[d, 150, 340, 110], [d, 650, 340, 110], ['🌼', 250, 420, 40], ['🌼', 560, 422, 40]] };
  if (pi === 1) return { theme, label: `${it.label}을 찾았어요`, actors: [[h.e, 290, 356, 190], [it.e, 540, 320, 140]], decor: [['✨', 450, 200, 46], ['✨', 620, 220, 42], [d, 130, 350, 90]] };
  if (pi === 2) return { theme, label: en.label, actors: [[h.e, 260, 362, 180], [en.mate, 560, 366, 150]], decor: [[it.e, 410, 310, 96], ['💛', 410, 170, 46]] };
  return { theme, label: '이야기 끝', actors: [[h.e, 380, 348, 190], [it.e, 600, 350, 96]], decor: [['💛', 230, 200, 50], ['💛', 640, 190, 42], ['✏️', 150, 410, 54], ['🎨', 690, 410, 54]] };
}


/* ============================================================
   v4 — 루루 탐험대 · 생각 놀이터 "왜 넣었나요?" 근거
   ============================================================ */
const PLAY_WHY = {
  sudoku: {
    title: '4×4 그림 스도쿠',
    tag: '규칙 찾기 · 논리 추론',
    why: '가로줄·세로줄·2×2 칸에 같은 그림이 한 번씩만. 반복되는 규칙을 찾고 분류하며 논리적으로 생각하는 힘을 길러요.',
    src: '2019 개정 누리과정 자연탐구 영역(반복되는 규칙 찾기·분류하기) 기반 5살 두뇌 놀이',
    srcShort: '2019 개정 누리과정 자연탐구',
  },
  go: {
    title: '미니 바둑',
    tag: '집중력 · 문제 해결 · 기다리기(만족 지연)',
    why: '상대 차례를 기다리며 내 수를 생각해요. 집중력, 문제 해결력, 기다리는 힘을 함께 길러요.',
    src: '만 5세 68명 바둑 놀이 연구(Kim & Cho, 2010, Korean Journal of Human Ecology) — 지능·문제 해결력·기다리는 힘에 긍정적 영향 보고',
    srcShort: 'Kim & Cho, 2010 · Korean Journal of Human Ecology',
  },
  chess: {
    title: '미니 체스',
    tag: '시공간 기억 · 다음 수 미리 생각하기 · 집중력',
    why: '말이 갈 수 있는 칸을 머릿속에 그리며 다음 수를 미리 생각해요. 시공간 기억과 집중력을 길러요.',
    src: '만 5~6세 88명 체스 연구(Yakushina et al., 2025, PMC12318946) 시공간 작업기억 향상 보고 · 유아 체스 10주 연구(Tatlıpınar & Serçe, 2019) 집중력 향상 보고',
    srcShort: 'Yakushina et al., 2025 · PMC12318946 / Tatlıpınar & Serçe, 2019',
  },
  creator: {
    title: '내가 만드는 이야기',
    tag: '이야기 순서 · 말하기 표현',
    why: '주인공·장소·물건·결말을 고르고 직접 그려요. 앞뒤가 맞는 이야기를 지어 말하는 힘이 자라요.',
    src: '2019 개정 누리과정 의사소통 영역(이야기 듣고 이해하기·말하기) 기반',
    srcShort: '2019 개정 누리과정 의사소통',
  },
};

/* ============================================================
   v4 — 레벨 체크 (부모 체크리스트 → 아이와 확인 미니 문제)
   · 의료 진단·서열화 아님 · 가정 성장 참고용
   ============================================================ */
const LEVEL_NOTICE = '이 레벨 체크는 의료 진단이나 서열화가 아니에요. 가정에서 아이가 무엇을 좋아하고 어디까지 해 보는지 살펴보는 "성장 참고용" 놀이예요.';
const LV4_TO_LV = { 1: 1, 2: 2, 3: 2, 4: 3 };
const LEVEL_CHECK = {
  areas: [
    {
      id: 'k', subj: 'k', name: '한글', full: '한글 · 의사소통', emoji: '📖',
      basis: '2019 개정 누리과정 KICCE 유아관찰척도(의사소통) · 2022 개정 초등 교육과정 입학 전 문해 기준',
      basisShort: '누리과정 KICCE 관찰척도 + 2022 개정 초등 문해 기준',
      stages: [
        { n: 1, name: '그림·이름/통문자 인식', desc: '그림에 맞는 낱말을 통째로 읽거나 자기 이름·친숙한 글자를 알아봐요.',
          play: '그림 보고 낱말 찾기 · 내 이름 글자 찾기',
          go: { kind: 'lesson', subj: 'k', label: '한글 놀이 시작' }, go2: { kind: 'story', subj: 'k', label: '그림책 읽기' } },
        { n: 2, name: '자음·모음 이름·소릿값 연결', desc: '자음(ㄱ, ㄴ, ㅁ…)과 모음(ㅏ, ㅗ…)의 이름·소리를 알고 낱말의 첫소리를 찾아요.',
          play: '같은 첫소리 찾기 · 공통 글자 놀이',
          go: { kind: 'lesson', subj: 'k', label: '한글 놀이 시작' }, go2: { kind: 'story', subj: 'k', label: '그림책 읽기' } },
        { n: 3, name: '받침 없는 낱말 해독', desc: '자음과 모음을 이어 붙여 받침 없는 글자(나, 모, 사…)를 소리 내어 읽어요.',
          play: '받침 없는 낱말 이어 읽기 · 낱말 카드 만들기',
          go: { kind: 'lesson', subj: 'k', label: '한글 놀이 시작' }, go2: { kind: 'story', subj: 'k', label: '그림책 읽기' } },
        { n: 4, name: '짧은 문장 읽기·말하기 순서', desc: '“고양이가 생선을 먹어요” 같은 짧은 문장을 읽고, 들은 말의 순서를 맞춰요.',
          play: '짧은 문장 읽기 · 이야기 만들기',
          go: { kind: 'lesson', subj: 'k', label: '한글 놀이 시작' }, go2: { kind: 'play', play: 'creator', label: '이야기 만들기' } },
      ],
      parent: [
        '그림을 보고 낱말을 통째로 읽거나, 자기 이름 글자를 알아봐요.',
        '‘ㄱ, ㄴ, ㅅ’ 같은 자음과 ‘ㅏ, ㅓ, ㅗ’ 모음의 이름이나 소리를 흉내 내요.',
        '‘ㅁ’ 소리로 시작하는 낱말(문, 모자, 마음)을 찾아 말해요.',
        '‘ㅁ+ㅗ=모’처럼 받침 없는 글자를 하나씩 이어 읽어요.',
        '“고양이가 생선을 먹어요” 같은 짧은 문장을 읽거나, 들은 말의 순서를 맞춰요.',
      ],
      probes: {
        1: { type: 'tap', p: '그림을 보고 낱말을 찾아봐.', vis: '<span class="pic-tile">🍎</span>', opts: ['사과', '나무', '우산'], ans: 0,
          read: '그림을 보고 낱말을 찾아봐. 사과, 나무, 우산.', ok: '맞아! 사과야.', no: '괜찮아! 빨간 과일은 사과야.' },
        2: { type: 'tap', p: '‘ㅁ(미음)’ 소리로 시작하는 낱말을 골라 봐.', vis: '<span class="probe-letter">ㅁ</span>', opts: ['문', '개', '비'], ans: 0,
          read: '미음 소리로 시작하는 낱말을 골라 봐. 문, 개, 비.', ok: '맞아! 문은 ㅁ으로 시작해.', no: '괜찮아! 문이 ㅁ으로 시작해.' },
        3: { type: 'tap', p: '이어서 읽으면 무슨 낱말일까?', vis: '<span class="probe-hangul">ㅁ + ㅗ → 모<br>ㅈ + ㅏ → 자</span>', opts: ['모자', '가방', '신발'], ans: 0,
          read: '미음에 오를 더하면 모, 지읒에 아를 더하면 자. 이어서 읽으면 무슨 낱말일까? 모자, 가방, 신발.', ok: '맞아! 모자!', no: '괜찮아! 모와 자를 이으면 모자야.' },
        4: { type: 'tap', p: '토끼가 무엇을 먹을까?', sentence: '토끼가 당근을 먹어요.', guide: '아이에게 위 문장을 직접 소리 내어 읽어 보게 한 뒤, 질문에 답하게 해 주세요.',
          opts: ['당근', '사과', '우유'], ans: 0, read: '토끼가 무엇을 먹을까? 당근, 사과, 우유.', ok: '맞아! 토끼가 당근을 먹어!', no: '괜찮아! 문장에 당근이 나왔어.' },
      },
    },
    {
      id: 'm', subj: 'm', name: '수학', full: '수학 · 자연탐구', emoji: '🔢',
      basis: '2019 개정 누리과정 KICCE 유아관찰척도 문항 5(물체 세어 수량 알기) · 초1 「9까지의 수」 준비 기준',
      basisShort: '누리과정 KICCE 관찰척도 문항 5 + 초1 「9까지의 수」 준비 기준',
      stages: [
        { n: 1, name: '1~5 짚어 세기 · 많다/적다', desc: '물건을 하나씩 짚으며 1~5까지 세고, 두 무리를 눈으로 보고 많다·적다를 알아봐요.',
          play: '동그라미 세기 · 많고 적음 놀이',
          go: { kind: 'lesson', subj: 'm', label: '수학 놀이 시작' }, go2: { kind: 'play', play: 'sudoku', label: '그림 스도쿠 해 보기' } },
        { n: 2, name: '10 안팎 일대일 대응 · 0~9 숫자', desc: '물건과 숫자를 하나씩 짝지어 세고, 0~9 숫자를 보고 이름을 말해요.',
          play: '10칸 판에 하나씩 놓기 · 숫자 짝 찾기',
          go: { kind: 'lesson', subj: 'm', label: '수학 놀이 시작' }, go2: { kind: 'play', play: 'sudoku', label: '그림 스도쿠 해 보기' } },
        { n: 3, name: '20 안팎 세기 · 모으기/가르기', desc: '20 안팎까지 세고, 10을 둘로 나누거나 모아서 10을 만들어요.',
          play: '10 가르기·모으기 · 묶어 세기',
          go: { kind: 'lesson', subj: 'm', label: '수학 놀이 시작' }, go2: { kind: 'play', play: 'sudoku', label: '그림 스도쿠 해 보기' } },
        { n: 4, name: '규칙 찾기 · 분류 · 간단한 더하기/빼기', desc: '반복되는 규칙을 찾고, 한 자리 수를 간단히 더하거나 빼요.',
          play: '규칙 찾기 · 수직선 점프 더하기',
          go: { kind: 'lesson', subj: 'm', label: '수학 놀이 시작' }, go2: { kind: 'play', play: 'chess', label: '미니 체스 해 보기' } },
      ],
      parent: [
        '1부터 5까지 물건을 하나씩 짚으며 세요.',
        '두 무리를 보고 “이게 더 많아”라고 바로 알아봐요.',
        '1~10까지 물건과 숫자를 하나씩 짝지어요.',
        '0~9 숫자를 보고 이름을 말해요.',
        '10개를 둘로 나누거나(5와 5, 7과 3) 20까지 세어요.',
        '빨강·파랑·빨강·파랑처럼 반복되는 규칙을 찾거나, 5+2처럼 간단한 더하기·빼기를 해요.',
      ],
      probes: {
        1: { type: 'tap', p: '동그라미가 몇 개일까?', vis: dotsRow(4, '#E8703A', '주황 동그라미 4개'), opts: ['3', '4', '5'], ans: 1,
          read: '동그라미가 몇 개일까? 셋, 넷, 다섯.', ok: '맞아! 하나, 둘, 셋, 넷!', no: '괜찮아! 하나씩 짚어 보면 넷이야.' },
        2: { type: 'tap', p: '10칸 판에 동그라미가 몇 개일까? 하나씩 짚어 세어 봐.', vis: tenFrame(8, { color: '#E8703A', label: '10칸 판에 동그라미 8개' }), opts: ['7', '8', '9'], ans: 1,
          read: '열 칸 판에 동그라미가 몇 개일까? 하나씩 짚어 세어 봐. 일곱, 여덟, 아홉.', ok: '맞아! 여덟 개!', no: '괜찮아! 다섯 칸을 채우고 세 칸 더라서 여덟 개야.' },
        3: { type: 'tap', p: '10개 묶음 하나와 낱개 4개. 모두 몇 개일까?', vis: '<span class="probe-ten">' + tenFrame(10, { color: '#E8703A', label: '10개 묶음' }) + dotsRow(4, '#3F7D5C', '낱개 4개') + '</span>', opts: ['13', '14', '15'], ans: 1,
          read: '열 개 묶음 하나와 낱개 네 개. 모두 몇 개일까? 열셋, 열넷, 열다섯.', ok: '맞아! 10하고 4니까 14!', no: '괜찮아! 10 다음에 11, 12, 13, 14야.' },
        4: { type: 'tap', p: '빨강, 파랑, 빨강, 파랑, 빨강… 다음에 올 것은?', vis: '<span class="probe-pattern"><i class="pd red"></i><i class="pd blue"></i><i class="pd red"></i><i class="pd blue"></i><i class="pd red"></i><b>?</b></span>', opts: ['파랑', '빨강', '노랑'], ans: 0,
          read: '빨강, 파랑, 빨강, 파랑, 빨강. 다음에 올 것은? 파랑, 빨강, 노랑.', ok: '맞아! 빨강 다음엔 파랑이야.', no: '괜찮아! 빨강, 파랑이 번갈아 나와. 다음은 파랑이야.' },
      },
    },
    {
      id: 'e', subj: 'e', name: '영어', full: '영어 · 친숙도', emoji: '🎈',
      basis: '2019 개정 누리과정 KICCE 유아관찰척도(의사소통·외국어 친숙도) 기반 4단계 듣기·따라 말하기 기준',
      basisShort: '누리과정 KICCE 관찰척도 기반 듣기·따라 말하기 친숙도',
      stages: [
        { n: 1, name: '인사·노래 친숙', desc: '“Hello”, “Bye-bye” 같은 인사말과 영어 노래를 즐겁게 들어요.',
          play: '영어 인사 노래 · 따라 말하기',
          go: { kind: 'lesson', subj: 'e', label: '영어 놀이 시작' }, go2: { kind: 'concepts', subj: 'e', label: '원어민 영어 보기' } },
        { n: 2, name: '색·동물·숫자 단어', desc: '색깔, 동물, 숫자 같은 쉬운 영어 단어를 듣고 알아봐요.',
          play: '색깔·동물 낱말 듣고 고르기',
          go: { kind: 'lesson', subj: 'e', label: '영어 놀이 시작' }, go2: { kind: 'concepts', subj: 'e', label: '원어민 영어 보기' } },
        { n: 3, name: '짧은 생활 표현', desc: '“Thank you”, “I’m hungry” 같은 짧은 생활 표현을 듣고 따라 말해요.',
          play: '생활 표현 듣고 따라 말하기',
          go: { kind: 'lesson', subj: 'e', label: '영어 놀이 시작' }, go2: { kind: 'concepts', subj: 'e', label: '원어민 영어 보기' } },
        { n: 4, name: '그림 보고 짧은 질문 답하기', desc: '그림을 보고 “What is this?” 같은 짧은 질문에 한두 낱말로 답해요.',
          play: '그림 보고 영어 질문 답하기',
          go: { kind: 'lesson', subj: 'e', label: '영어 놀이 시작' }, go2: { kind: 'concepts', subj: 'e', label: '원어민 영어 보기' } },
      ],
      parent: [
        '“Hello”, “Bye-bye” 같은 인사말이나 영어 노래를 좋아해요.',
        '색(red, blue), 동물(cat, dog), 숫자(one, two) 중 아는 영어 단어를 말해요.',
        '“Thank you”, “I’m hungry” 같은 짧은 생활 표현을 따라 말해요.',
        '그림을 보고 “What’s this?” 하고 물으면 영어 낱말이나 가리키기로 답해요.',
        '영어로 짧게 물어보면 한두 낱말이라도 대답하려고 해요.',
      ],
      probes: {
        1: { type: 'tap', p: '잘 들어 봐. “Hello!”는 어떤 인사일까?', audio: [{ t: '잘 들어 봐.', lang: 'ko-KR' }, { t: 'Hello!', lang: 'en-US' }], opts: ['안녕!', '잘 자!', '고마워!'], ans: 0,
          ok: '맞아! Hello는 안녕!', no: '괜찮아! Hello는 안녕! 이란 뜻이야.' },
        2: { type: 'tap', p: '잘 들어 봐. 무슨 색일까?', audio: [{ t: '잘 들어 봐.', lang: 'ko-KR' }, { t: 'a blue ball', lang: 'en-US' }], opts: ['<span class="opt-pic">🔴</span>', '<span class="opt-pic">🔵</span>', '<span class="opt-pic">🟢</span>'], ans: 1,
          ok: '맞아! blue는 파란색!', no: '괜찮아! blue는 파란색이야.' },
        3: { type: 'tap', p: '잘 들어 봐. 무슨 뜻일까?', audio: [{ t: '잘 들어 봐.', lang: 'ko-KR' }, { t: "I'm hungry.", lang: 'en-US' }], opts: ['배고파', '목말라', '졸려'], ans: 0,
          ok: '맞아! I\'m hungry는 배고파!', no: '괜찮아! I\'m hungry는 배고파야.' },
        4: { type: 'tap', p: '그림을 보고 “What is this?” 질문에 답해 봐.', vis: '<span class="pic-tile">🐱</span>', audio: [{ t: '그림을 보고 질문에 답해 봐.', lang: 'ko-KR' }, { t: 'What is this?', lang: 'en-US' }], opts: ['It is a cat.', 'It is a dog.', 'It is a fish.'], ans: 0,
          ok: '맞아! It is a cat!', no: '괜찮아! 고양이는 cat이야.' },
      },
    },
    {
      id: 'sp', subj: 'r', name: '말하기·어휘', full: '말하기·어휘 (만 4~5세 관찰)', emoji: '💬',
      basis: '2019 개정 누리과정 KICCE 유아관찰척도(의사소통) 만 4~5세 문장 길이·어휘·이야기 순서 6개 항목',
      basisShort: '누리과정 KICCE 관찰척도 의사소통 · 만 4~5세 6개 항목',
      stages: [
        { n: 1, name: '두 낱말 이상 이어 말하기', desc: '“엄마 물 주세요”처럼 두 낱말 이상을 이어서 문장으로 말해요.',
          play: '그림 보고 한 문장 말하기 · 이름 대기 놀이',
          go: { kind: 'play', play: 'creator', label: '이야기 만들기' }, go2: { kind: 'story', subj: 'r', label: '그림책 같이 읽기' } },
        { n: 2, name: '감정·꾸미는 말 붙이기', desc: '‘신나요’, ‘조금’, ‘정말’ 같은 감정이나 꾸미는 말을 붙여 말해요.',
          play: '오늘 기분 말하기 · 그림 일기',
          go: { kind: 'play', play: 'creator', label: '이야기 만들기' }, go2: { kind: 'story', subj: 'r', label: '그림책 같이 읽기' } },
        { n: 3, name: '지난 일·까닭 이어 말하기', desc: '‘먹었어요’처럼 지난 일을 나타내거나 ‘그래서’, ‘왜냐하면’으로 까닭을 이어 말해요.',
          play: '어제 한 일 말하기 · 왜냐하면 놀이',
          go: { kind: 'play', play: 'creator', label: '이야기 만들기' }, go2: { kind: 'story', subj: 'r', label: '그림책 같이 읽기' } },
        { n: 4, name: '이야기 순서·경험 전달', desc: '‘처음에는… 그다음에…’ 순서대로 오늘 있었던 일을 들려주듯 말해요.',
          play: '4쪽 이야기 만들기 · 그림 일기 발표',
          go: { kind: 'play', play: 'creator', label: '이야기 만들기' }, go2: { kind: 'story', subj: 'r', label: '그림책 같이 읽기' } },
      ],
      parent: [
        '문장 길이 — 두 낱말 이상을 이어서 문장으로 말해요. (“엄마 물 주세요”)',
        '감정·부사 어휘 — ‘신나요’, ‘조금’, ‘정말’ 같은 꾸미는 말을 써요.',
        '시제 — ‘먹었어요’, ‘놀았어요’처럼 지난 일을 나타내는 말을 써요.',
        '연결어 — ‘그래서’, ‘왜냐하면’으로 까닭이나 다음 일을 이어 말해요.',
        '이야기 순서 — ‘처음에는… 그다음에…’ 순서대로 말해요.',
        '경험 전달 — 오늘 있었던 일을 다른 사람에게 들려주듯 말해요.',
      ],
      probes: {
        1: { type: 'talk', p: '“오늘 뭐 했어?” 하고 물어보세요. 아이가 두 낱말 이상 이어서 말하나요?', guide: '정답이 없어요. 아이가 실제로 말한 모습을 보고 골라 주세요.', opts: ['이어서 말해요', '한 낱말만 해요'], ans: 0,
          ok: '아이의 말을 잘 살폈어요.', no: '지금 모습 그대로가 참고가 돼요.' },
        2: { type: 'talk', p: '“오늘 기분이 어때?” 하고 물어보세요. ‘정말 신나요’, ‘조금 졸려요’처럼 감정이나 꾸미는 말을 붙이나요?', opts: ['붙여 말해요', '아직이에요'], ans: 0,
          ok: '아이의 말을 잘 살폈어요.', no: '지금 모습 그대로가 참고가 돼요.' },
        3: { type: 'talk', p: '“어제 뭐 했어?” 하고 물어보세요. ‘먹었어요’, ‘놀았어요’처럼 지난 일을 나타내는 말을 쓰나요?', opts: ['써요', '아직이에요'], ans: 0,
          ok: '아이의 말을 잘 살폈어요.', no: '지금 모습 그대로가 참고가 돼요.' },
        4: { type: 'talk', p: '“오늘 있었던 일을 처음부터 차례대로 말해 볼까?” 하고 물어보세요. 있었던 일을 순서대로 이어서 말하나요?', opts: ['차례대로 말해요', '아직이에요'], ans: 0,
          ok: '아이의 말을 잘 살폈어요.', no: '지금 모습 그대로가 참고가 돼요.' },
      },
    },
  ],
};

/* ============================================================
   v4 — 사회성 · 상호작용 체크 (질병관리청 K-DST 개정판 54~71개월)
   · 기질 vs 상담 권장 신호 구분 · 의료 진단 대체 아님
   ============================================================ */
const SOCIAL_CHECK = {
  id: 'soc', name: '사회성 · 상호작용', full: '사회성 · 상호작용 체크 (영검 기준)', emoji: '🤝',
  basis: '질병관리청 한국 영유아 발달선별검사(K-DST) 개정판 54~59 · 60~65 · 66~71개월 사회성 영역',
  basisShort: 'K-DST 개정판 54~71개월 사회성 영역 · 질병관리청',
  notice: '조용히 혼자 노는 것을 좋아하는 기질 자체는 자연스러운 모습일 수 있어요. 다만 아래 K-DST 사회성 추가 질문 신호가 함께 보인다면 단순 기질로만 넘기지 말고, 영유아건강검진이나 소아청소년과·발달 전문가와 가볍게 상의해 보세요.',
  basicTitle: '사회성 기본 체크 5항목',
  basicSub: '또래와 어울리는 일상 모습을 떠올리며 골라 주세요.',
  basicOpts: ['잘 해요', '가끔 해요', '아직 어려워요'],
  basic: [
    '또래와 차례나 규칙을 지켜 놀이를 해요 (예: 윷놀이, 보드게임)',
    '자기 생각을 말하고 다른 아이의 말을 귀 기울여 들어요',
    '놀이 방법을 다른 아이와 이야기 나눠요',
    '시키지 않아도 아는 사람에게 인사해요',
    '친구에게 같이 놀자고 먼저 제안해요',
  ],
  extraTitle: '기질로 지나치기 쉬운 추가 확인 신호 6항목',
  extraSub: 'K-DST 사회성 추가 질문 1~6 · 최근 2주를 떠올려 주세요.',
  extraOpts: ['해당 없음', '가끔 그래요', '자주 그래요'],
  extra: [
    { q: '보호자와 눈을 잘 맞추지 않아요', note: '다른 것에 깊이 집중 중일 때는 제외' },
    { q: '이름을 불러도 대부분 쳐다보지 않아요', note: '청력 이상이나 집중 중일 때는 제외' },
    { q: '손가락으로 가리키며 반응 살피기, 물건 가져다 보여주기, 같이 놀자 조르기를 하지 않아요', note: '' },
    { q: '또래 아이들에게 관심이 없어요', note: '지켜보거나 따라 하거나 함께 놀려 하지 않음' },
    { q: '간단한 규칙이 있는 편 나누기 놀이(숨바꼭질 등)나 3인 이상 역할놀이(가게·학교 놀이)를 하지 않아요', note: '' },
    { q: '다른 사람의 감정이나 의도를 파악하기 어려워해요', note: '60개월 이상 참고' },
  ],
  consultTitle: '가볍게 상담해 보시길 권해요',
  consultText: '영유아건강검진이나 소아청소년과 방문 시 이 화면을 보여 주며 가볍게 상담해 보시는 것을 권해요. 이 화면은 진단이 아니라 아이의 모습을 기록한 참고 자료예요.',
  okTitle: '지금은 큰 걱정 없이 지켜봐도 좋아요',
  okText: '또래와 어울리는 모습이 잘 보여요. 아래 놀이는 어느 아이에게나 좋은 상호작용 놀이예요.',
  tipsTitle: '오늘의 집 상호작용 놀이 팁',
  tips: [
    { t: '규칙 있는 2인 놀이', d: '미니 바둑 2인 대결·윷놀이·보드게임처럼 차례를 기다리고 규칙을 지키는 놀이를 하루 10분 함께해요.', act: { kind: 'play', play: 'go', label: '미니 바둑 2인 대결' } },
    { t: '감정 이름 붙여 주기', d: '“지금 속상했구나”, “신나서 뛰었구나”처럼 아이 마음에 이름을 붙여 말해 주세요.' },
    { t: '역할 놀이 함께하기', d: '가게 놀이·병원 놀이처럼 역할을 나눠 3인 이상으로 놀아 보세요.' },
    { t: '같이 보기·가리키기', d: '아이가 흥미를 보이는 것을 함께 바라보고 “우와, 저거 봐!” 하고 반응해 주세요.' },
  ],
};
