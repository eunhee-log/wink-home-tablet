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
