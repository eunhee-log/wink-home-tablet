/* ============================================================
   오늘의 15분 홈스쿨 — 앱 로직
   localStorage: wh_ 접두어 · 아이별·날짜별 분리 저장
   ============================================================ */

/* ---------- 아이콘 ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>',
  chart: '<path d="M4 20h16"/><path d="M6.5 20v-6M12 20V7M17.5 20v-9"/>',
  print: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.3 7.2l2 1.2M17.7 15.6l2 1.2M4.3 16.8l2-1.2M17.7 8.4l2-1.2"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  speaker: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8.5 8.5 0 0 1 0 12"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  ext: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M9 6H5.5A1.5 1.5 0 0 0 4 7.5v11A1.5 1.5 0 0 0 5.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/>',
};
function ic(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ---------- 저장소 ---------- */
const LS = {
  get(k, fb) { try { const v = localStorage.getItem(k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 환경 무시 */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
};
const K = {
  settings: 'wh_settings', age: 'wh_age', learner: 'wh_learner',
  level: (c) => `wh_level_${c}`,
  diagDone: (c) => `wh_diag_done_${c}`,
  diagSkip: (c) => `wh_diag_skip_${c}`,
  day: (c, d) => `wh_day_${c}_${d}`,
  stats: (c) => `wh_stats_${c}`,
  wrong: (c) => `wh_wrong_${c}`,
  concepts: (c) => `wh_concepts_${c}`,
  learned: (c) => `wh_learned_${c}`,
};

const LEARNERS = { a: '1번 별님', b: '2번 달님' };
const ORDER = ['k', 'm', 'e', 'r'];
const WEEK_GOAL = 12;
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

const pad = (n) => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dkey(new Date());
function fmtDate(d) { return `${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`; }
function fmtDot(d) { return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; }
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const enc = (s) => encodeURIComponent(s || '');

/* ---------- 상태 ---------- */
const SET_D = { sound: true, goalMin: 15, defaultAge: 5 };
let settings = Object.assign({}, SET_D, LS.get(K.settings, {}));
let ages = Object.assign({ a: 5, b: 5 }, LS.get(K.age, {}));
let learner = LS.get(K.learner, 'a'); if (!LEARNERS[learner]) learner = 'a';
if (!ages[learner]) ages[learner] = 5;

const state = {
  tab: 'home', conceptFilter: 'all', wsSubject: 'all', wsAge: null, wsSeed: 1,
  resetOpen: false, toastTimer: null, parentSub: 'report', wsWrong: false,
};
let session = null; // 레슨 진행 상태

const saveSettings = () => LS.set(K.settings, settings);
const saveAges = () => LS.set(K.age, ages);
const saveLearner = () => LS.set(K.learner, learner);
const curAge = () => ages[learner];

/* ---------- 레벨 (과목별 Lv.1 ~ Lv.3 = 5 ~ 7세) ---------- */
const LV_LADDER = [
  { lv: 1, age: 5, label: 'Lv.1 입문', sub: '5세' },
  { lv: 2, age: 6, label: 'Lv.2 기초', sub: '6세' },
  { lv: 3, age: 7, label: 'Lv.3 도약 · 예비초', sub: '7세' },
];
function getLevels(child) { const l = LS.get(K.level(child), null); return l && typeof l === 'object' ? l : null; }
function saveLevels(child, lv) { LS.set(K.level(child), lv); }
function diagDone(child) { return LS.get(K.diagDone(child), false) === true; }
function diagSkipped(child) { return LS.get(K.diagSkip(child), false) === true; }
function levelOf(child, sid) {
  const lv = getLevels(child);
  if (lv && lv[sid]) return Number(lv[sid]);
  return ages[child] - 4;
}
function subjAgeOf(child, sid) { return 4 + levelOf(child, sid); }
function applyDiagLevels(child, lv) {
  const mid = Math.round((lv.k + lv.m + lv.e) / 3);
  const levels = { k: lv.k, m: lv.m, e: lv.e, r: mid };
  saveLevels(child, levels);
  LS.set(K.diagDone(child), true);
  LS.set(K.diagSkip(child), false);
  ages[child] = 4 + mid; saveAges();
  state.wsAge = null;
}
function setSubjectLevel(child, sid, lv) {
  const base = ages[child] - 4;
  const cur = getLevels(child) || { k: base, m: base, e: base, r: base };
  cur[sid] = Number(lv);
  if (!cur.k || !cur.m || !cur.e || !cur.r) { cur.k = cur.k || base; cur.m = cur.m || base; cur.e = cur.e || base; cur.r = cur.r || base; }
  saveLevels(child, cur);
  LS.set(K.diagDone(child), true);
  LS.set(K.diagSkip(child), false);
  state.wsAge = null;
}

/* ---------- 기록 접근 ---------- */
function getDay(child, dk = todayKey()) { return LS.get(K.day(child, dk), {}); }
function setDay(child, dk, rec) { LS.set(K.day(child, dk), rec); }
function isDone(child, sid, dk = todayKey()) { const rec = getDay(child, dk); return !!(rec[sid] && rec[sid].done); }
function doneCount(child, dk = todayKey()) { const rec = getDay(child, dk); return ORDER.filter(s => rec[s] && rec[s].done).length; }
function daySeconds(child, dk = todayKey()) { const rec = getDay(child, dk); return rec.sec || 0; }
function addSeconds(child, sec) {
  if (sec <= 0) return;
  const dk = todayKey(); const rec = getDay(child, dk);
  rec.sec = Math.min(7200, (rec.sec || 0) + Math.round(sec));
  setDay(child, dk, rec);
}
function getStats(child) { return LS.get(K.stats(child), {}); }
function bumpStats(child, sid, score, total) {
  const s = getStats(child); const cur = s[sid] || { runs: 0, q: 0, ok: 0 };
  cur.runs += 1; cur.q += total; cur.ok += score; s[sid] = cur; LS.set(K.stats(child), s);
}
function getWrong(child) { const l = LS.get(K.wrong(child), []); return Array.isArray(l) ? l : []; }
function setWrong(child, l) { LS.set(K.wrong(child), l); }
function addWrong(child, q, subject, age) {
  const list = getWrong(child);
  const hit = list.find(x => x.id === q.id);
  if (hit) { hit.tries = (hit.tries || 1) + 1; hit.date = todayKey(); }
  else list.push({ id: q.id, subject, age, c: q.c || '', date: todayKey(), tries: 1 });
  setWrong(child, list);
}
function removeWrong(child, id) { setWrong(child, getWrong(child).filter(x => x.id !== id)); }
function getConcepts(child) { return LS.get(K.concepts(child), {}); }
function markConcept(child, subject, age) {
  if (!CONCEPTS[subject]) return;
  const map = getConcepts(child);
  map[`c-${subject}-${age}`] = { subject, age, date: todayKey() };
  LS.set(K.concepts(child), map);
}
function getLearned(child) { const l = LS.get(K.learned(child), []); return Array.isArray(l) ? l : []; }
function addLearned(child, item) {
  if (!item.term) return;
  const list = getLearned(child);
  const key = `${item.kind || 'term'}|${item.subject}|${item.term}`;
  if (list.find(x => x.k === key)) return;
  list.unshift(Object.assign({ k: key, date: todayKey() }, item));
  if (list.length > 200) list.length = 200;
  LS.set(K.learned(child), list);
}

function weekDates(base = new Date()) {
  const day = (base.getDay() + 6) % 7; // 월=0
  const mon = new Date(base.getFullYear(), base.getMonth(), base.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
}
function weekCount(child, base = new Date()) {
  return weekDates(base).reduce((acc, d) => acc + doneCount(child, dkey(d)), 0);
}
function streakDays(child) {
  let n = 0; const d = new Date();
  if (doneCount(child, dkey(d)) === 0) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    if (doneCount(child, dkey(d)) > 0) { n++; d.setDate(d.getDate() - 1); } else break;
  }
  return n;
}
function nextIncomplete(child, afterSubj) {
  const start = afterSubj ? ORDER.indexOf(afterSubj) + 1 : 0;
  for (let i = start; i < ORDER.length; i++) if (!isDone(child, ORDER[i])) return ORDER[i];
  return null;
}
function findStory(id) {
  for (const age of Object.keys(STORIES)) { const s = STORIES[age].find(x => x.id === id); if (s) return s; }
  return null;
}

/* ---------- 소리 ---------- */
let audioCtx = null;
function sfx(kind) {
  if (!settings.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    const t = audioCtx.currentTime;
    const notes = kind === 'ok' ? [[660, 0], [880, 0.1]] : [[300, 0], [230, 0.12]];
    notes.forEach(([f, off]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.exponentialRampToValueAtTime(0.08, t + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.16);
      o.connect(g); g.connect(audioCtx.destination); o.start(t + off); o.stop(t + off + 0.2);
    });
  } catch (e) { /* 소리 실패는 조용히 넘김 */ }
}
function speakSeq(seq) {
  if (!settings.sound) return;
  if (!seq || !seq.length) return;
  try {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
    window.speechSynthesis.cancel();
    const vs = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    seq.forEach(it => {
      if (!it || !it.t) return;
      const u = new SpeechSynthesisUtterance(it.t);
      const lang = it.lang || 'ko-KR';
      u.lang = lang; u.rate = lang.indexOf('en') === 0 ? 0.8 : 0.95; u.pitch = 1.05;
      const v = vs.find(x => x.lang === lang) || vs.find(x => x.lang && x.lang.replace('_', '-').indexOf(lang.slice(0, 2)) === 0);
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    });
  } catch (e) { /* 음성 미지원 기기에서는 조용히 넘김 */ }
}
function speak(text, lang = 'ko-KR') { if (!text) return; speakSeq([{ t: text, lang }]); }
let autoSpeakTimer = null;
function autoSpeak(seq) {
  if (!settings.sound) return;
  clearTimeout(autoSpeakTimer);
  autoSpeakTimer = setTimeout(() => speakSeq(seq), 380);
}
function stopSpeak() {
  clearTimeout(autoSpeakTimer);
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
}
function plainText(html) {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
}
function buildAudio(raw, age, optHtmls) {
  const a = [];
  if (raw.read) a.push({ t: raw.read, lang: raw.rlang || 'ko-KR' });
  if (raw.en) a.push({ t: raw.en, lang: raw.lang || 'en-US' });
  if (a.length) return a;
  const p = plainText(raw.p);
  if (raw.lang === 'en-US' && raw.speak && /들어|듣고/.test(p)) return [{ t: '잘 들어 봐.', lang: 'ko-KR' }, { t: raw.speak, lang: 'en-US' }];
  let t = p;
  if (Number(age) === 5) {
    const o = (optHtmls || raw.opts || []).map(plainText).filter(x => x && /[가-힣A-Za-z0-9]/.test(x));
    if (o.length) t += ' ' + o.join(', ');
  }
  return [{ t, lang: raw.lang === 'en-US' && !/[가-힣]/.test(p) ? 'en-US' : 'ko-KR' }];
}

/* ---------- 토스트 ---------- */
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- 공통 조각 ---------- */
const badge = (sid) => `<span class="badge b-${sid}">${SUBJ[sid].tab}</span>`;
function learnerSwitch() {
  return `<div class="seg" role="group" aria-label="학습자 선택">
    ${Object.keys(LEARNERS).map(id => `<button class="seg-btn ${learner === id ? 'on' : ''}" data-act="learner" data-val="${id}" aria-pressed="${learner === id}">${ic(id === 'a' ? 'star' : 'moon', 'sm')}${LEARNERS[id]}</button>`).join('')}
  </div>`;
}
function ageSwitch(act = 'age') {
  return `<div class="seg" role="group" aria-label="연령 모드">
    ${[5, 6, 7].map(a => `<button class="seg-btn ${curAge() === a ? 'on' : ''}" data-act="${act}" data-val="${a}" aria-pressed="${curAge() === a}">${a}세</button>`).join('')}
  </div>`;
}
function vhead(iconName, title, sub, right = '') {
  return `<header class="vhead">
    <span class="mark">${ic(iconName)}</span>
    <div class="vh-t"><h1>${title}</h1><p class="sub">${sub}</p></div>
    <div class="vh-r">${right}</div>
  </header>`;
}
function videoCard(sid, age, compact = false) {
  const v = VIDEOS[sid][age];
  return `<button class="video-card v-${sid} ${compact ? 'compact' : ''}" data-act="video" data-subj="${sid}" data-age="${age}" aria-label="${SUBJ[sid].tab} 개념 영상 ${v.title} 보기">
    <span class="vc-thumb">
      <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" onerror="this.style.display='none'">
      <span class="vc-play">${ic('play')}</span>
      <span class="vc-len">${v.len}</span>
    </span>
    <span class="vc-body">
      <span class="vc-top">${badge(sid)}<span class="vc-ch">${v.ch}</span></span>
      <b class="vc-title">${v.title}</b>
      ${compact ? '' : `<span class="vc-note">${v.note}</span>`}
    </span>
  </button>`;
}

/* ============================================================
   홈
   ============================================================ */
function renderHome() {
  const doneFlag = diagDone(learner);

  const hero = !doneFlag ? `<section class="lt-hero card" aria-label="레벨 테스트">
      <span class="lt-hero-ic">${ic('star')}</span>
      <div class="lt-hero-t">
        <span class="lt-kick">1분 레벨 테스트</span>
        <b>딱 맞는 놀이를 먼저 찾아볼까?</b>
        <span>그림 놀이 6개만 하면 끝나요.</span>
      </div>
      <button class="btn primary big lt-hero-btn" data-act="diag-open">${ic('play')} 레벨 테스트 시작하기</button>
    </section>` : '';

  const cards = ORDER.map(sid => {
    const s = SUBJ[sid];
    const effAge = subjAgeOf(learner, sid);
    const lv = levelOf(learner, sid);
    const ok = isDone(learner, sid);
    const line = (s.today && s.today[effAge]) || s.desc[effAge] || '';
    const say = `${s.name} ${lv}단계. ${line}. 시작하려면 시작하기를 눌러 봐.`;
    return `<article class="kc card s-${sid} ${ok ? 'done' : ''}">
      <div class="kc-top">
        <span class="badge b-${sid}">${s.tab}</span>
        <span class="lv-badge ${doneFlag ? 'rec' : ''}">Lv.${lv}${doneFlag ? ' 추천' : ''}</span>
      </div>
      <div class="kc-name">${s.name}</div>
      <div class="kc-line">${line}</div>
      <div class="kc-actions">
        <button class="kc-listen" data-act="speak" data-say="${enc(say)}" data-lang="ko-KR" aria-label="${s.name} 듣기">${ic('speaker')}<span>듣기</span></button>
        <button class="kc-go ${ok ? 'again' : ''}" data-act="start" data-subj="${sid}">${ok ? `${ic('check')}<span>한 번 더</span>` : `${ic('play')}<span>시작하기</span>`}</button>
      </div>
    </article>`;
  }).join('');

  return `
  <header class="kid-top">
    <div class="kid-brand"><span class="mark">${ic('home')}</span><h1>오늘의 15분 홈스쿨</h1></div>
    ${learnerSwitch()}
  </header>
  ${hero}
  <div class="kid-sub"><h2>오늘 할 놀이</h2></div>
  <div class="kc-grid">${cards}</div>
  `;
}
function WRONG_HINT(n) { return n > 0 ? `헷갈린 문제 ${n}개를 다시 풀어 보세요.` : '오늘의 도장 4개를 모두 모았어요. 개념 도감에서 복습해 보세요.'; }

/* ============================================================
   개념 도감
   ============================================================ */
function renderConcepts() {
  const age = curAge();
  const f = state.conceptFilter;
  const subs = f === 'all' ? ORDER : [f];
  const learned = getLearned(learner);
  const cmap = getConcepts(learner);

  const conceptCards = subs.filter(sid => CONCEPTS[sid]).map(sid => {
    const c = CONCEPTS[sid][age];
    const got = cmap[`c-${sid}-${age}`];
    return `<article class="concept-card card s-${sid}">
      <div class="cc-head">${badge(sid)}<span class="cc-tag">개념 카드</span><span class="cc-date">${got ? `${ic('check', 'sm')} ${got.date.slice(5).replace('-', '.')} 학습` : '아직 안 배웠어요'}</span></div>
      <h3>${c.title}</h3>
      <p class="cc-body">${c.body}</p>
      <div class="cc-ex">${c.ex}</div>
      ${c.exText ? `<p class="cc-extext">${c.exText}</p>` : ''}
      <div class="cc-actions">
        <button class="btn sm" data-act="speak" data-say="${enc(c.speak)}" data-lang="${c.lang}">${ic('speaker', 'sm')} 개념 듣기</button>
        <button class="btn sm" data-act="video" data-subj="${sid}" data-age="${age}">${ic('video', 'sm')} 개념 영상</button>
      </div>
    </article>`;
  }).join('');

  const terms = learned.filter(x => x.kind !== 'story' && x.age === age && (f === 'all' || x.subject === f))
    .filter((x, i, arr) => arr.findIndex(y => y.term === x.term && y.subject === x.subject) === i);
  const termsHtml = terms.length ? terms.map(x => {
    const say = x.subject === 'e' ? x.term.split(' · ')[0] : x.term.replace(/^공통 글자 /, '').replace(/'/g, '');
    return `<li class="term-item">
      ${badge(x.subject)}
      <span class="term-m"><b>${x.term}</b><span>${x.sub || ''}</span></span>
      <span class="term-r">
        ${x.subject === 'e' ? `<button class="icon-btn sm" data-act="speak" data-say="${enc(say)}" data-lang="en-US" aria-label="발음 듣기">${ic('speaker', 'sm')}</button>` : ''}
        <span class="term-date">${x.date.slice(5).replace('-', '.')}</span>
      </span>
    </li>`;
  }).join('') : `<li class="empty-line">아직 배운 낱말이 없어요. 과목을 완료하면 여기에 모여요.</li>`;

  const stories = learned.filter(x => x.kind === 'story' && x.age === age && (f === 'all' || f === 'r'));
  const storiesHtml = stories.length ? stories.map(x => {
    const st = findStory(x.story);
    if (!st) return '';
    return `<article class="story-book card">
      <div class="sb-head"><span class="story-mini">${st.emoji}</span><div><b>${st.title}</b><span>${st.summary}</span></div><span class="cc-date">${x.date.slice(5).replace('-', '.')}</span></div>
      <div class="sb-q"><span class="sb-l">이야기 질문</span><ol>${st.qs.map(q => `<li>${q.p}</li>`).join('')}</ol></div>
      <div class="sb-parent"><span class="sb-l">부모님 대화 질문</span><p>${st.parent}</p></div>
    </article>`;
  }).join('') : '';

  const filterBtn = (val, label) => `<button class="chip ${f === val ? 'on' : ''}" data-act="cfilter" data-val="${val}" aria-pressed="${f === val}">${label}</button>`;

  return `
  ${vhead('book', '개념 도감', `${LEARNERS[learner]} · ${age}세가 배운 낱말·원리·표현을 언제든 다시 봐요`, learnerSwitch())}
  <div class="chip-row">${filterBtn('all', '전체')}${filterBtn('k', '국어')}${filterBtn('m', '수학')}${filterBtn('e', '영어')}${filterBtn('r', '독서')}</div>

  <section class="sec"><h2>개념 영상</h2><span>${age}세 추천 · 1~5분 영상 · 같은 영상 세 번 반복해 보세요</span></section>
  <div class="video-strip">${subs.map(sid => videoCard(sid, age)).join('')}</div>

  ${f !== 'e' && f !== 'r' ? (() => { const tq = QB.m[age].filter(q => q.vis && /패턴|규칙|비교|도형|많고|길이|가르기|묶어|수직선|덧셈|뺄셈|시계/.test(q.c || '')).slice(0, 3); return tq.length ? `<section class="sec"><h2>생각 한 컷</h2><span>규칙 · 짝 찾기 · 길이 비교 — 그림으로 생각해요</span></section>
  <div class="think-grid">${tq.map(q => `<article class="think-card card s-m"><span class="think-tag">${ic('star', 'sm')} 생각 한 컷</span><div class="think-vis">${q.vis}</div><p>${plainText(q.p)}</p></article>`).join('')}</div>` : ''; })() : ''}

  ${conceptCards ? `<section class="sec"><h2>${age}세 개념 카드</h2><span>10초면 다시 떠올려요</span></section>
  <div class="concept-grid">${conceptCards}</div>` : ''}

  ${f !== 'r' ? `<section class="sec"><h2>배운 낱말 · 표현</h2><span>${terms.length}개</span></section>
  <ul class="term-list card">${termsHtml}</ul>` : ''}

  ${(f === 'r' || f === 'all') ? `<section class="sec"><h2>읽은 이야기</h2><span>${stories.length}편 · 질문과 대화 질문을 다시 봐요</span></section>
  ${storiesHtml || `<div class="card empty-card">아직 읽은 이야기가 없어요. 홈에서 오늘의 독서를 시작해 보세요.</div>`}` : ''}
  `;
}

/* ============================================================
   출석 · 도장판
   ============================================================ */
function renderStamps() {
  const dates = weekDates(new Date());
  const today = dkey(new Date());
  const wk = weekCount(learner);
  const streak = streakDays(learner);
  const done = doneCount(learner);
  const goalPct = Math.min(100, Math.round(wk / WEEK_GOAL * 100));
  const goalHit = wk >= WEEK_GOAL;

  const head = dates.map(d => {
    const isT = dkey(d) === today;
    const isF = d.getDay() === 0;
    return `<div class="gd ${isT ? 'today' : ''} ${isF ? 'sun' : ''}"><span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b></div>`;
  }).join('');

  const rows = ORDER.map(sid => {
    const cells = dates.map(d => {
      const ok = isDone(learner, sid, dkey(d));
      const isT = dkey(d) === today;
      return `<div class="gc ${isT ? 'today' : ''}"><span class="stamp ${ok ? 'filled s-' + sid : 'empty'}" aria-label="${d.getMonth() + 1}월 ${d.getDate()}일 ${SUBJ[sid].tab} ${ok ? '완료' : '미완료'}">${ok ? ic('check', 'sm') : ''}</span></div>`;
    }).join('');
    return `<div class="grow"><div class="gl"><span class="gl-dot s-${sid}"></span>${SUBJ[sid].tab}</div>${cells}</div>`;
  }).join('');

  const milestones = [
    { n: 4, label: '첫 도장', icon: 'star' },
    { n: 12, label: '주간 목표', icon: 'award' },
    { n: 20, label: '도장 마스터', icon: 'check' },
  ].map(m => `<div class="ms ${wk >= m.n ? 'got' : ''}">
      <span class="ms-badge">${ic(m.icon)}</span>
      <div><b>${m.label}</b><span>${m.n}개 ${wk >= m.n ? '달성!' : `· ${Math.max(0, m.n - wk)}개 남음`}</span></div>
    </div>`).join('');

  return `
  ${vhead('award', '출석 · 도장판', `${LEARNERS[learner]}의 이번 주 7일 × 4과목 도장`, learnerSwitch())}
  <section class="week-summary card">
    <div class="ws-item"><span>이번 주 완료</span><b>${wk}<small> / 28</small></b></div>
    <div class="ws-item"><span>연속 출석</span><b>${streak}<small>일</small></b></div>
    <div class="ws-item"><span>오늘 도장</span><b>${done}<small> / 4</small></b></div>
    <div class="ws-goal">
      <div class="wsg-head"><span>주간 목표 ${WEEK_GOAL}개</span><b>${goalHit ? '달성!' : `${goalPct}%`}</b></div>
      <div class="goal-bar"><i style="width:${goalPct}%"></i></div>
    </div>
  </section>

  <section class="sec"><h2>이번 주 도장판</h2><span>${dates[0].getMonth() + 1}.${dates[0].getDate()} – ${dates[6].getMonth() + 1}.${dates[6].getDate()} · 오늘은 진한 칸</span></section>
  <div class="stamp-grid card">
    <div class="grow ghead"><div class="gl"></div>${head}</div>
    ${rows}
  </div>

  <section class="sec"><h2>주간 목표 배지</h2><span>도장을 모으면 배지가 열려요</span></section>
  <div class="ms-row">${milestones}</div>
  `;
}

/* ============================================================
   학부모 리포트
   ============================================================ */
function cleanTerm(t) {
  return String(t || '').replace(/^공통 글자 /, '').replace(/'/g, '').replace(/ · .*/, '');
}
function todayParentQuestion(child) {
  const dk = todayKey(); const rec = getDay(child, dk);
  if (rec.r && rec.r.done && rec.r.storyId) {
    const st = findStory(rec.r.storyId);
    if (st && st.parent) return st.parent;
  }
  const todays = getLearned(child).filter(x => x.date === dk && x.kind !== 'story' && x.age === ages[child]);
  const usable = todays.find(x => x.subject !== 'k' || !/이해|읽기|넣기|첫소리|인사 낱말/.test(x.term));
  if (usable) {
    const t = cleanTerm(usable.term);
    if (usable.subject === 'k') return `오늘 배운 낱말 ‘${t}’을(를) 집 안에서 함께 찾아보고 소리 내어 읽어 보세요.`;
    if (usable.subject === 'm') return `저녁 간식 개수를 세며 오늘 배운 ‘${t}’을(를) 함께 이야기해 보세요.`;
    if (usable.subject === 'e') return `오늘 배운 ‘${t}’을(를) 가리키며 소리 내어 따라 해 보세요.`;
  }
  const doneAny = doneCount(child, dk) > 0;
  return doneAny ? '오늘 배운 것을 가족에게 한 가지 이야기해 보게 해 주세요.' : '오늘 홈에서 첫 과목을 함께 고르며 “오늘은 뭐가 궁금해?”라고 물어보세요.';
}
function levelCardHTML(id) {
  const done = diagDone(id);
  const rows = ORDER.map(sid => {
    const cur = levelOf(id, sid);
    const btn = (v) => `<button class="lv-btn ${cur === v ? 'on' : ''}" data-act="setlv" data-child="${id}" data-subj="${sid}" data-val="${v}" aria-pressed="${cur === v}">Lv.${v}</button>`;
    return `<div class="lv-row">
        <span class="lv-subj"><span class="gl-dot s-${sid}"></span><b>${SUBJ[sid].name}</b></span>
        <div class="lv-seg" role="group" aria-label="${LEARNERS[id]} ${SUBJ[sid].tab} 레벨">${btn(1)}${btn(2)}${btn(3)}</div>
      </div>`;
  }).join('');
  return `<div class="lv-card card ${learner === id ? 'on' : ''}">
    <div class="lv-head"><span class="lv-who">${ic(id === 'a' ? 'star' : 'moon', 'sm')}${LEARNERS[id]}</span><span class="lv-state">${done ? '진단 완료' : `진단 전 · 기본 Lv.${ages[id] - 4}`}</span></div>
    ${rows}
    <div class="lv-foot"><button class="btn sm" data-act="diag-start" data-child="${id}">${ic('refresh', 'sm')} 레벨 테스트 다시 보기</button></div>
  </div>`;
}
function renderParent() {
  const sub = state.parentSub || 'report';
  return `<div class="pb-row card no-print">
      <div class="pb-chips">
        <button class="chip ${sub === 'report' ? 'on' : ''}" data-act="psub" data-val="report" aria-pressed="${sub === 'report'}">리포트</button>
        <button class="chip ${sub === 'settings' ? 'on' : ''}" data-act="psub" data-val="settings" aria-pressed="${sub === 'settings'}">설정</button>
      </div>
      <span class="pb-note">학부모 전용 화면</span>
    </div>` + (sub === 'settings' ? renderSettings() : renderReport());
}
function renderReport() {
  const a = learner, b = learner === 'a' ? 'b' : 'a';
  const today = todayKey();

  const compare = (child) => {
    const rec = getDay(child, today);
    const mins = Math.floor((rec.sec || 0) / 60);
    return { today: doneCount(child, today), week: weekCount(child), streak: streakDays(child), mins };
  };
  const ca = compare('a'), cb = compare('b');
  const col = (c) => `${c.today}/4 · ${c.week}/28 · ${c.streak}일 · ${c.mins}분`;

  const compareRows = [
    ['오늘 도장', `${ca.today} / 4`, `${cb.today} / 4`],
    ['이번 주 도장', `${ca.week} / 28`, `${cb.week} / 28`],
    ['연속 학습', `${ca.streak}일`, `${cb.streak}일`],
    ['오늘 학습 시간', `${ca.mins}분`, `${cb.mins}분`],
  ].map(r => `<tr><th>${r[0]}</th><td class="${learner === 'a' ? 'hl' : ''}">${r[1]}</td><td class="${learner === 'b' ? 'hl' : ''}">${r[2]}</td></tr>`).join('');

  const wrongRows = ['a', 'b'].map(id => {
    const n = getWrong(id).length;
    return `<div class="wr-row">
      <span class="wr-name">${LEARNERS[id]}</span>
      <span class="wr-n ${n ? '' : 'zero'}">헷갈린 문제 <b>${n}</b>개</span>
      ${n ? `<button class="btn sm primary" data-act="review" data-child="${id}">다시 풀기 ${ic('arrow', 'sm')}</button>` : `<span class="wr-ok">${ic('check', 'sm')} 정리됐어요</span>`}
    </div>`;
  }).join('');

  const stats = { a: getStats('a'), b: getStats('b') };
  const subjRows = ORDER.map(sid => {
    const bar = (id) => {
      const st = stats[id][sid];
      if (!st || !st.q) return `<div class="acc-row"><span class="acc-name ${learner === id ? 'on' : ''}">${LEARNERS[id]}</span><div class="acc-track"><i class="s-${sid}" style="width:0%"></i></div><span class="acc-num muted">기록 없음</span></div>`;
      const pct = Math.round(st.ok / st.q * 100);
      return `<div class="acc-row"><span class="acc-name ${learner === id ? 'on' : ''}">${LEARNERS[id]}</span><div class="acc-track"><i class="s-${sid}" style="width:${pct}%"></i></div><span class="acc-num"><b>${pct}%</b> <span>· ${st.runs}회</span></span></div>`;
    };
    return `<div class="subj-acc">
      <div class="sa-head">${badge(sid)}<b>${SUBJ[sid].full}</b></div>
      ${bar('a')}${bar('b')}
    </div>`;
  }).join('');

  const practice = [];
  ['a', 'b'].forEach(id => {
    getWrong(id).forEach(w => practice.push({ child: id, w }));
  });
  practice.sort((x, y) => (y.w.tries || 1) - (x.w.tries || 1));
  const practiceHtml = practice.length ? practice.slice(0, 8).map(p => {
    const q = QINDEX[p.w.id] ? QINDEX[p.w.id].q : null;
    const term = (q && q.c) || p.w.c || '문제';
    return `<li class="pr-item">${badge(p.w.subject)}<span class="pr-term">${term}</span><span class="pr-who">${LEARNERS[p.child]}${p.w.tries > 1 ? ` · ${p.w.tries}번 틀림` : ''}</span></li>`;
  }).join('') : `<li class="empty-line">아직 헷갈린 문제가 없어요. 틀린 문제는 자동으로 모여 다시 풀 수 있어요.</li>`;

  const pq = ['a', 'b'].map(id => `<div class="pq-item">
      <span class="pq-who">${LEARNERS[id]}</span>
      <p>${todayParentQuestion(id)}</p>
    </div>`).join('');

  const ladder = `<div class="lv-ladder card" aria-label="레벨 단계 안내">
      ${LV_LADDER.map((x, i) => `${i ? `<span class="lv-arrow">${ic('arrow', 'sm')}</span>` : ''}<div class="lv-step ${x.lv === 3 ? 'top' : ''}"><b>${x.label}</b><span>${x.sub}</span></div>`).join('')}
    </div>`;
  const levelSection = `<section class="sec"><h2>레벨 진단 · 수동 조정</h2><span>과목별 Lv.1 / Lv.2 / Lv.3 — 한 번 누르면 바로 바뀌어요</span></section>
  ${ladder}
  <div class="lv-grid">${levelCardHTML('a')}${levelCardHTML('b')}</div>`;

  return `
  ${vhead('chart', '학부모 리포트', '진단 레벨·오늘과 이번 주 기록을 한눈에 봐요', learnerSwitch())}

  ${levelSection}

  <section class="sec"><h2>한눈에 비교</h2><span>오늘 · 이번 주 · 연속 학습</span></section>
  <div class="card compare-card">
    <table class="cmp-table">
      <thead><tr><th></th><th class="${learner === 'a' ? 'hl' : ''}">${ic('star', 'sm')} 1번 별님</th><th class="${learner === 'b' ? 'hl' : ''}">${ic('moon', 'sm')} 2번 달님</th></tr></thead>
      <tbody>${compareRows}</tbody>
    </table>
  </div>

  <section class="sec"><h2>맞춤 오답 복습</h2><span>틀린 문제를 맞히면 목록에서 졸업해요</span></section>
  <div class="card wr-card">${wrongRows}</div>

  <section class="sec"><h2>과목별 누적 학습</h2><span>완료 횟수와 첫 시도 정답률</span></section>
  <div class="card acc-card">${subjRows}</div>

  <section class="sec"><h2>연습이 필요한 개념</h2><span>최근 틀린 문제에서 모았어요</span></section>
  <ul class="card practice-list">${practiceHtml}</ul>

  <section class="sec"><h2>오늘의 가정 연계 질문</h2><span>오늘 저녁 한 줄이면 충분해요</span></section>
  <div class="card pq-card">${pq}</div>

  <div class="report-cta">
    <button class="btn primary" data-act="go-worksheet" data-child="${learner}">${ic('print', 'sm')} ${LEARNERS[learner]} · ${curAge()}세 A4 워크지 만들기</button>
  </div>
  `;
}

/* ============================================================
   워크지 (A4 인쇄)
   ============================================================ */
function wsHeader(sid, age) {
  const full = sid === 'all' ? '전체 종합 (한글 · 수학 · 영어 · 독서)' : SUBJ[sid].full;
  const d = new Date();
  return `<div class="ws-head">
    <div class="ws-brand">
      <span class="ws-logo">15</span>
      <div><div class="ws-title">오늘의 15분 홈스쿨 · 워크지</div><div class="ws-sub">${full} · ${age}세</div></div>
    </div>
    <table class="ws-meta">
      <tr><th>이름</th><td>${LEARNERS[learner]}</td><th>날짜</th><td>${fmtDot(d)} (${DAYS[d.getDay()]})</td></tr>
      <tr><th>오늘 한 일</th><td colspan="3">□ 다 했어요 &nbsp;&nbsp; <span class="ws-mini">가볍게 5분, 집에서 한 장</span></td></tr>
    </table>
  </div>`;
}
function wsFooter(parentQ) {
  return `<div class="ws-parent">${parentQ ? `<b>부모님과 한 줄 대화</b> ${parentQ}` : '<b>오늘의 한 줄</b> 오늘 배운 것 중 하나를 가족에게 이야기해 보세요.'}</div>
  <div class="ws-foot">
    <div class="ws-stamp"><span>오늘의 칭찬 도장</span><i></i><i></i><i></i></div>
    <div class="ws-note">집에서 가볍게 5분! &nbsp;·&nbsp; 오늘의 15분 홈스쿨</div>
  </div>`;
}
function traceRow(text, pic = '') {
  return `<div class="ws-trace-row">${pic ? `<span class="ws-trace-pic">${pic}</span>` : ''}<span class="ws-trace">${text}</span><span class="ws-write-line"></span></div>`;
}

function wsKorean(age) {
  if (age === 5) {
    const words = shuffle(QB.k[5].filter(q => q.vis && q.vis.includes('pic-tile') && !q.vis.includes('word-tile')).slice(0, 6));
    const picks = words.slice(0, 3);
    const trace = ['사과', '나무', '우산'];
    const pics = ['🍎', '🐶', '☂️'];
    const wordRight = shuffle(['사과', '강아지', '우산']);
    return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>그림에 알맞은 낱말을 따라 써요</div>
      ${trace.map((w, i) => traceRow(w, pics[i])).join('')}
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>그림과 낱말을 선으로 이어요</div>
      <div class="ws-match"><div class="ws-col">${pics.map(p => `<span class="ws-pic">${p}</span>`).join('')}</div><div class="ws-col ws-col-r">${wordRight.map(w => `<span class="ws-word">${w}</span>`).join('')}</div></div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>그림에 알맞은 낱말에 ○ 하세요</div>
      <div class="ws-circle-row">${picks.map(q => `<div class="ws-cq"><span class="ws-pic sm">${(q.vis.match(/>([^<]+)</) || [])[1] || ''}</span><span>${shuffle(q.opts).map(o => `<em>${o}</em>`).join(' ')}</span></div>`).join('')}</div>
    </section>`;
  }
  if (age === 6) {
    const rows = COMMON_ROWS.slice(0, 2);
    const words = rows.map(r => r.words.join(' · '));
    const pairs = [{ a: '멍멍', b: '개' }, { a: '칙칙폭폭', b: '기차' }, { a: '반짝반짝', b: '별' }];
    const right = shuffle(pairs.map(p => p.b));
    return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>세 낱말에 모두 들어 있는 글자를 찾아 ○ 하고, 빈칸에 써요</div>
      ${rows.map(r => `<div class="ws-common"><span class="ws-common-w">${r.words.join(' · ')}</span><span class="ws-ans">공통 글자 (<span class="ws-blank"></span>)</span></div>`).join('')}
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>공통 글자와 낱말을 따라 써요</div>
      ${traceRow(rows[0].letter + '   ' + rows[0].words[0])}${traceRow(rows[1].letter + '   ' + rows[1].words[1])}
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>소리를 흉내 낸 말과 알맞은 것을 선으로 이어요</div>
      <div class="ws-match"><div class="ws-col">${pairs.map(p => `<span class="ws-word">${p.a}</span>`).join('')}</div><div class="ws-col ws-col-r">${right.map(w => `<span class="ws-word">${w}</span>`).join('')}</div></div>
    </section>`;
  }
  const bank = ['먹어요', '우산', '닦아요'];
  return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>빈칸에 알맞은 낱말을 보기에서 골라 써요</div>
    <div class="ws-bank">보기 &nbsp; ${bank.map(b => `<span>${b}</span>`).join(' &nbsp; ')}</div>
    <div class="ws-qline">1) 고양이가 생선을 <span class="ws-blank long"></span>.</div>
    <div class="ws-qline">2) 비가 와서 <span class="ws-blank long"></span>을 썼어요.</div>
    <div class="ws-qline">3) 아침에 일어나면 이를 <span class="ws-blank long"></span>.</div>
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>낱말을 따라 써요</div>
    ${traceRow('고양이')}${traceRow('우산')}${traceRow('생선')}
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>문장을 따라 써요</div>
    ${traceRow('고양이가 생선을 먹어요.')}
  </section>`;
}

function wsMath(age) {
  if (age === 5) {
    return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>말한 수만큼 10칸 판에 동그라미를 그려요</div>
      <div class="ws-tf-row">${[5, 7, 9].map(n => `<div class="ws-tf"><span class="ws-tf-n">${n}개</span>${tenFrame(0, { label: '빈 10칸 판' })}</div>`).join('')}</div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>개수를 세어 칸에 써요</div>
      <div class="ws-count-row">
        <div class="ws-count"><span>${dotsRow(4, '#1D4ED8', '동그라미 4개')}</span><span class="ws-blank short"></span>개</div>
        <div class="ws-count"><span>${dotsRow(7, '#0F766E', '동그라미 7개')}</span><span class="ws-blank short"></span>개</div>
      </div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>더 긴 막대에 색칠해요</div>
      <div class="ws-bars">${compareBars(10, 4)}</div>
    </section>`;
  }
  if (age === 6) {
    return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>수 가르기 — 빈칸에 알맞은 수를 써요</div>
      <div class="ws-tree-row">${splitTree(10, 7, null)}${splitTree(10, 6, null)}${splitTree(9, 4, null)}</div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>모으기 — 두 수를 모으면 얼마일까요?</div>
      <div class="ws-tree-row">${splitTree(null, 7, 3)}${splitTree(null, 6, 4)}${splitTree(null, 8, 2)}</div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>패턴 — 빈칸에 알맞은 모양을 그려요</div>
      <div class="ws-pat-row">${shapesRow([{ t: 'circle', c: '#1D4ED8' }, { t: 'circle', c: '#B45309' }, { t: 'circle', c: '#1D4ED8' }, { t: 'circle', c: '#B45309' }, null], { cell: 46 })}</div>
      <div class="ws-pat-row">${shapesRow([{ t: 'square', c: '#0F766E' }, { t: 'square', c: '#0F766E' }, { t: 'circle', c: '#6D28D9' }, { t: 'square', c: '#0F766E' }, { t: 'square', c: '#0F766E' }, null], { cell: 42 })}</div>
    </section>`;
  }
  return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>수직선을 보고 계산해요</div>
      <div class="ws-nl-row">
        <div class="ws-nl">${numberLine(8, 5, { min: 0, max: 15 })}<div class="ws-eq">8 + 5 = <span class="ws-blank short"></span></div></div>
        <div class="ws-nl">${numberLine(14, -6, { min: 0, max: 15 })}<div class="ws-eq">14 − 6 = <span class="ws-blank short"></span></div></div>
      </div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>시계 바늘을 그려요</div>
      <div class="ws-clock-row">
        <div class="ws-clock"><span>3시</span>${clockSvg(3, 0, { blank: true })}</div>
        <div class="ws-clock"><span>7시 30분</span>${clockSvg(7, 30, { blank: true })}</div>
        <div class="ws-clock-q">짧은바늘은 <b>시</b>, 긴바늘은 <b>분</b>을 가리켜요.</div>
      </div>
    </section>
    <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>묶어 세기 — 모두 몇일까요?</div>
      <div class="ws-group-row">
        <div class="ws-group">${groupBlocks(1, 4)}<span class="ws-eq">=<span class="ws-blank short"></span></span></div>
        <div class="ws-group">${groupBlocks(2, 3)}<span class="ws-eq">=<span class="ws-blank short"></span></span></div>
      </div>
    </section>`;
}

function wsEnglish(age) {
  const words = EN_WORDS[age];
  const left = words.map(w => w.en);
  const right = shuffle(words.map(w => w.ko));
  const trace = age === 5 ? ['Aa  apple', 'Bb  banana', 'Cc  cat'] : age === 6 ? ['a red apple', 'a blue ball', 'a yellow star'] : ['What\'s your name?', 'My name is Mina.', 'Nice to meet you.'];
  return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>영어 낱말과 뜻을 선으로 이어요</div>
    <div class="ws-match ws-match-en"><div class="ws-col">${left.map(w => `<span class="ws-word en">${w}</span>`).join('')}</div><div class="ws-col ws-col-r">${right.map(w => `<span class="ws-word">${w}</span>`).join('')}</div></div>
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>따라 쓰기 — 천천히 또박또박</div>
    ${trace.map(t => traceRow(t)).join('')}
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>발음 안내 — 소리 내어 따라 해요</div>
    <div class="ws-pron">${words.map(w => `<span><b>${w.en}</b> ${w.pr} <em>${w.ko}</em></span>`).join('')}</div>
  </section>`;
}

function wsReading(age) {
  const st = STORIES[age][state.wsSeed % STORIES[age].length];
  return `<section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>오늘의 짧은 이야기를 읽어요 — <b>${st.title}</b></div>
    <div class="ws-story">${st.text.map(t => `<p>${t}</p>`).join('')}</div>
    <div class="ws-story-sum">한 줄 요약: <span class="ws-blank long"></span></div>
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>이야기를 읽고 답해요</div>
    ${st.qs.map((q, i) => `<div class="ws-qline">${i + 1}) ${q.p} <span class="ws-blank long"></span></div>`).join('')}
  </section>
  <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>이야기를 그림으로 그려요</div>
    <div class="ws-draw"></div>
  </section>
  <section class="ws-sec ws-reading-parent"><b>부모님과 한 줄 대화</b> ${st.parent}</section>`;
}

function buildSheet(sid, age) {
  const st = STORIES[age][state.wsSeed % STORIES[age].length];
  let body = '';
  if (sid === 'all') {
    body = `<div class="ws-grid2">
      <section class="ws-sec"><div class="ws-h"><span class="ws-no">1</span>한글 · ${age === 5 ? '그림에 맞는 낱말에 ○' : age === 6 ? '공통 글자 찾기' : '빈칸에 알맞은 낱말'}</div>
        ${age === 5 ? `<div class="ws-circle-row sm">${[['🍎', ['사과', '나무']], ['☂️', ['우산', '신발']]].map(([p, o]) => `<div class="ws-cq"><span class="ws-pic sm">${p}</span><span>${o.map(x => `<em>${x}</em>`).join(' ')}</span></div>`).join('')}</div>`
        : age === 6 ? `<div class="ws-common"><span class="ws-common-w">${COMMON_ROWS[0].words.join(' · ')}</span><span class="ws-ans">(<span class="ws-blank"></span>)</span></div><div class="ws-common"><span class="ws-common-w">${COMMON_ROWS[1].words.join(' · ')}</span><span class="ws-ans">(<span class="ws-blank"></span>)</span></div>`
        : `<div class="ws-qline">고양이가 생선을 <span class="ws-blank"></span>.</div><div class="ws-qline">비가 와서 <span class="ws-blank"></span>을 썼어요.</div>`}
      </section>
      <section class="ws-sec"><div class="ws-h"><span class="ws-no">2</span>수학 · ${age === 5 ? '10칸 판에 7개 그리기' : age === 6 ? '10 가르기' : '수직선 계산'}</div>
        ${age === 5 ? `<div class="ws-tf">${tenFrame(0, { label: '빈 10칸 판' })}</div>`
        : age === 6 ? `<div class="ws-tree-row sm">${splitTree(10, 7, null)}${splitTree(10, 6, null)}</div>`
        : `<div class="ws-eq big">8 + 5 = <span class="ws-blank short"></span></div><div class="ws-eq big">14 − 6 = <span class="ws-blank short"></span></div>`}
      </section>
      <section class="ws-sec"><div class="ws-h"><span class="ws-no">3</span>영어 · 낱말과 뜻을 이어요</div>
        <div class="ws-match ws-match-en sm"><div class="ws-col">${EN_WORDS[age].slice(0, 3).map(w => `<span class="ws-word en">${w.en}</span>`).join('')}</div><div class="ws-col ws-col-r">${shuffle(EN_WORDS[age].slice(0, 3).map(w => w.ko)).map(w => `<span class="ws-word">${w}</span>`).join('')}</div></div>
      </section>
      <section class="ws-sec"><div class="ws-h"><span class="ws-no">4</span>독서 · ${st.title}</div>
        <div class="ws-story sm">${st.text.slice(0, 3).map(t => `<p>${t}</p>`).join('')}</div>
        <div class="ws-qline">${st.qs[0].p}</div>
        <div class="ws-draw sm"></div>
      </section>
    </div>`;
  } else if (sid === 'k') body = wsKorean(age);
  else if (sid === 'm') body = wsMath(age);
  else if (sid === 'e') body = wsEnglish(age);
  else body = wsReading(age);

  const parentQ = sid === 'r' || sid === 'all' ? st.parent : todayParentQuestion(learner);
  const wrongSec = state.wsWrong ? wsWrongSection() : '';
  return `${wsHeader(sid, age)}${body}${wrongSec}${wsFooter(parentQ)}`;
}

function wsWrongSection() {
  const list = getWrong(learner).map(w => QINDEX[w.id]).filter(Boolean).slice(0, 2);
  if (!list.length) return '';
  return `<section class="ws-sec ws-wrong-sec"><div class="ws-h"><span class="ws-no">＋</span>헷갈린 문제 다시 보기</div>
    ${list.map((it, i) => {
      const q = it.q;
      const opts = (q.opts || []).map(plainText).filter(x => x && /[가-힣A-Za-z0-9]/.test(x)).join(' / ');
      return `<div class="ws-qline">${i + 1}) ${plainText(q.p)} <span class="ws-blank"></span>${opts ? `<span class="ws-opts">보기: ${opts}</span>` : ''}</div>`;
    }).join('')}
  </section>`;
}

function renderWorksheet() {
  const sid = state.wsSubject;
  const defAge = sid !== 'all' ? subjAgeOf(learner, sid) : ages[learner];
  if (![5, 6, 7].includes(state.wsAge)) state.wsAge = defAge;
  const age = state.wsAge;
  const sheet = buildSheet(sid, age);
  const wrongN = getWrong(learner).length;
  const refLv = sid === 'all' ? ages[learner] - 4 : levelOf(learner, sid);
  const subBtn = (val, label) => `<button class="chip ${sid === val ? 'on' : ''}" data-act="wssub" data-val="${val}" aria-pressed="${sid === val}">${label}</button>`;
  const ageBtn = (a) => `<button class="seg-btn ${age === a ? 'on' : ''}" data-act="wsage" data-val="${a}" aria-pressed="${age === a}">${a}세</button>`;
  return `
  ${vhead('print', '워크지', '오늘 배운 것만 가볍게 A4 1장 — 레벨에 맞춰 바로 뽑아요', '')}
  <div class="ws-controls card no-print">
    <div class="wsc-row">
      <div class="wsc-g"><span class="wsc-l">학습자</span>${learnerSwitch()}</div>
      <div class="wsc-g"><span class="wsc-l">난이도</span><div class="seg">${ageBtn(5)}${ageBtn(6)}${ageBtn(7)}</div></div>
      <span class="ws-lv-note">${LEARNERS[learner]} · 추천 Lv.${refLv} 기준</span>
    </div>
    <div class="wsc-row">
      <span class="wsc-l">오늘 1장</span>
      <div class="chip-row">${subBtn('all', '오늘 배운 내용 1장')}${subBtn('k', '한글')}${subBtn('m', '수학')}${subBtn('e', '영어')}${subBtn('r', '독서')}</div>
      <button class="chip toggle ${state.wsWrong ? 'on' : ''}" data-act="wswrong" aria-pressed="${state.wsWrong}" ${wrongN ? '' : 'disabled'}>헷갈린 문제 포함${wrongN ? ` (${wrongN})` : ' (없음)'}</button>
    </div>
    <div class="wsc-row wsc-actions">
      <button class="btn" data-act="wsreroll">${ic('refresh', 'sm')} 새로 조합하기</button>
      <button class="btn primary" data-act="wsprint">${ic('print', 'sm')} A4 인쇄 · PDF 저장</button>
      <span class="wsc-hint">인쇄 창에서 ‘PDF로 저장’을 고르면 파일로도 받을 수 있어요.</span>
    </div>
  </div>
  <div class="sheet-wrap" id="sheetWrap"><div class="sheet" id="wsSheet">${sheet}</div></div>
  `;
}

/* ============================================================
   설정
   ============================================================ */
function renderSettings() {
  const segAge = [5, 6, 7].map(a => `<button class="seg-btn ${settings.defaultAge === a ? 'on' : ''}" data-act="defage" data-val="${a}" aria-pressed="${settings.defaultAge === a}">${a}세</button>`).join('');
  const segGoal = [15, 20].map(m => `<button class="seg-btn ${settings.goalMin === m ? 'on' : ''}" data-act="goal" data-val="${m}" aria-pressed="${settings.goalMin === m}">${m}분</button>`).join('');
  return `
  ${vhead('gear', '설정', '학습 기본값과 소리, 기록을 관리해요', '')}
  <div class="set-list">
    <section class="card set-card">
      <div class="set-t"><b>기본 연령</b><span>레벨을 정하기 전 기본 난이도예요. 레벨은 학부모 탭에서 과목별로 바꿀 수 있어요.</span></div>
      <div class="seg">${segAge}</div>
    </section>
    <section class="card set-card">
      <div class="set-t"><b>소리</b><span>문제를 열면 자동으로 읽어 주고, 개념·문제 듣기와 정답 효과음을 켜거나 꺼요.</span></div>
      <button class="switch ${settings.sound ? 'on' : ''}" data-act="sound" role="switch" aria-checked="${settings.sound}" aria-label="소리 켜기"><i></i><span>${settings.sound ? '켜짐' : '꺼짐'}</span></button>
    </section>
    <section class="card set-card">
      <div class="set-t"><b>하루 학습 목표</b><span>오늘 학습 시간 막대의 기준이 돼요.</span></div>
      <div class="seg">${segGoal}</div>
    </section>
    <section class="card set-card">
      <div class="set-t"><b>기록 초기화</b><span>1번 별님·2번 달님의 레벨 테스트 결과, 도장, 오답, 개념 도감, 리포트 기록을 모두 지워요. 설정은 그대로예요.</span></div>
      ${state.resetOpen ? `<div class="reset-confirm">
          <p><b>정말 모두 지울까요?</b> 되돌릴 수 없어요.</p>
          <div class="rc-actions"><button class="btn" data-act="reset-cancel">취소</button><button class="btn danger" data-act="reset-yes">기록 모두 지우기</button></div>
        </div>`
        : `<button class="btn danger-ghost" data-act="reset-open">기록 초기화</button>`}
    </section>
    <section class="card set-card about-card">
      <div class="set-t"><b>오늘의 15분 홈스쿨</b><span>무료 학습 웹앱 · 설치 없이 브라우저에서 바로 · 기록은 이 기기에만 저장돼요.</span></div>
      <ul class="about-list">
        <li><b>한글 → 수학 → 영어 → 독서</b> 하루 4과목 15분 코스</li>
        <li>10초 개념 카드 → 연습 문제 → 확인 마무리</li>
        <li>틀린 문제는 자동으로 모여 ‘다시 풀기’로 졸업</li>
        <li>A4 1장 워크지 인쇄·PDF 저장</li>
      </ul>
    </section>
  </div>`;
}

/* ============================================================
   레슨 플레이어
   ============================================================ */
function prepareQ(raw, subject, age) {
  const opts = shuffle(raw.opts.map((h, i) => ({ h, ok: i === raw.ans })));
  return {
    id: raw.id || '', p: raw.p, vis: raw.vis || '', hint: raw.hint || '', c: raw.c || '', sub: raw.sub || '',
    speak: raw.speak || '', lang: raw.lang || '', subject, age: Number(age), opts,
    audio: buildAudio(raw, age, opts.map(o => o.h)), think: !!raw.think,
  };
}
function pickQuestions(subject, age, n) {
  const bank = QB[subject][age];
  return shuffle(bank).slice(0, n).map(q => prepareQ(q, subject, age));
}

function startLesson(subject, opts = {}) {
  const age = subjAgeOf(learner, subject);
  stopSpeak();
  session = {
    mode: 'lesson', child: learner, subject, age, stage: subject === 'r' ? 'story' : 'concept',
    qs: [], idx: 0, score: 0, firstTry: true, qstate: { wrong: [], correct: false }, wrongThis: [],
    startTs: Date.now(), confirmQuit: false, conceptVideo: false, story: null, style: subject === 'r' ? 'story' : 'quiz',
    prevSubj: opts.prevSubj || null, spoke: null, watch: false,
  };
  if (subject === 'r') {
    const arr = STORIES[age];
    session.story = arr[Math.floor(Math.random() * arr.length)];
  }
  document.body.classList.add('ls-open');
  renderLesson();
}
function startQuizFromStory() {
  if (!session || !session.story) return;
  stopSpeak();
  session.qs = shuffle(storyQuestions(session.story, session.age)).map(q => prepareQ(q, 'r', session.age));
  session.idx = 0; session.score = 0; session.firstTry = true; session.qstate = { wrong: [], correct: false };
  session.stage = 'quiz'; session.spoke = null;
  renderLesson();
}
function replayStory() {
  if (!session || !session.story) return;
  stopSpeak();
  session.stage = 'story'; session.qs = []; session.watch = false; session.spoke = null;
  renderLesson();
}
function startReview(child) {
  const who = child || learner;
  learner = who; saveLearner();
  let list = getWrong(who).slice();
  // 없는 문제는 정리
  list = list.filter(x => QINDEX[x.id]);
  setWrong(who, list);
  if (!list.length) { toast('헷갈린 문제가 없어요. 정말 멋져요!'); return; }
  const picked = shuffle(list).slice(0, 5);
  const qs = picked.map(it => prepareQ(QINDEX[it.id].q, QINDEX[it.id].subject, QINDEX[it.id].age));
  session = {
    mode: 'review', child: who, age: ages[who], stage: 'quiz', qs, idx: 0, score: 0, graduated: 0,
    firstTry: true, qstate: { wrong: [], correct: false }, wrongThis: [], startTs: Date.now(), confirmQuit: false,
    subject: qs[0].subject,
  };
  document.body.classList.add('ls-open');
  renderLesson();
}
function closeLesson(silent) {
  if (session) {
    addSeconds(session.child, (Date.now() - session.startTs) / 1000);
  }
  stopSpeak();
  session = null;
  document.body.classList.remove('ls-open');
  const el = document.getElementById('lesson'); el.innerHTML = ''; el.classList.remove('open');
  render();
}

function currentQ() { return session.qs[session.idx]; }

function lessonTop(titleRight) {
  const s = session;
  const sid = s.stage === 'quiz' && s.mode === 'review' ? currentQ().subject : s.subject;
  const n = s.qs.length;
  const prog = s.stage === 'quiz' ? Math.round(((s.idx + (s.qstate.correct ? 1 : 0)) / n) * 100) : 0;
  return `<div class="ls-top">
      <button class="icon-btn" data-act="lesson-close" aria-label="학습 나가기">${ic('x')}</button>
      <div class="ls-title">${badge(sid)}<b>${s.mode === 'review' ? '헷갈린 문제 다시 풀기' : SUBJ[s.subject].name}</b><span class="ls-mode">${s.mode === 'review' ? '맞히면 졸업' : `Lv.${s.age - 4}`}</span></div>
      <div class="ls-count">${s.stage === 'quiz' ? `${s.idx + 1} / ${n}` : (titleRight || '')}</div>
    </div>
    ${s.stage === 'quiz' ? `<div class="ls-prog" aria-hidden="true"><i style="width:${prog}%"></i></div>` : ''}`;
}

function renderLesson() {
  const el = document.getElementById('lesson');
  if (!session) { el.classList.remove('open'); return; }
  let html = '';
  if (session.stage === 'concept') html = conceptHTML();
  else if (session.stage === 'story') html = storyHTML();
  else if (session.stage === 'quiz') html = quizHTML();
  else if (session.stage === 'result') html = resultHTML();
  html += session.confirmQuit ? `<div class="quit-bar" role="dialog" aria-label="그만할까요?">
      <p>여기서 그만할까요? 지금까지 푼 문제는 저장되지 않아요.</p>
      <div class="qb-actions"><button class="btn" data-act="quit-no">계속 하기</button><button class="btn danger" data-act="quit-yes">그만하기</button></div>
    </div>` : '';
  el.innerHTML = `<div class="ls-wrap">${html}</div>`;
  el.classList.add('open');
  window.scrollTo(0, 0);
  autoReadLesson();
}
function replayBar(label = '다시 듣기') {
  return `<div class="listen-bar"><button class="listen-big" data-act="replay">${ic('speaker')}<span>${label}</span></button></div>`;
}
function lessonAudio() {
  const s = session; if (!s) return [];
  if (s.stage === 'concept') { const c = CONCEPTS[s.subject][s.age]; return [{ t: c.speak || c.key || c.title, lang: c.lang || 'ko-KR' }]; }
  if (s.stage === 'story' && s.story) return [{ t: s.story.text.join(' '), lang: 'ko-KR' }];
  if (s.stage === 'quiz') { const q = currentQ(); return q ? q.audio : []; }
  return [];
}
function autoReadLesson() {
  const s = session; if (!s) return;
  if (s.stage === 'concept' && s.spoke !== 'concept') { s.spoke = 'concept'; autoSpeak(lessonAudio()); }
  else if (s.stage === 'story' && s.spoke !== 'story') { s.spoke = 'story'; autoSpeak(lessonAudio()); }
  else if (s.stage === 'quiz') {
    const q = currentQ();
    if (q && s.spoke !== q.id) { s.spoke = q.id; autoSpeak(q.audio); }
  }
}

function conceptHTML() {
  const s = session; const c = CONCEPTS[s.subject][s.age]; const v = VIDEOS[s.subject][s.age];
  return `${lessonTop('')}
  ${replayBar('다시 듣기')}
  <div class="ls-body">
    <div class="concept-stage card s-${s.subject} ${s.age === 5 ? 'a5' : ''}">
      <div class="cs-head"><span class="badge b-${s.subject}">${SUBJ[s.subject].tab}</span><span class="cs-tag">개념 카드</span></div>
      <h2 class="cs-title">${c.title}</h2>
      <div class="cs-vis">${c.ex}</div>
      ${c.exText ? `<p class="cs-extext">${c.exText}</p>` : ''}
      <p class="cs-key">${c.key || ''}</p>
      ${s.age > 5 ? `<p class="cs-body">${c.body}</p>` : ''}
      <div class="cs-actions">
        <button class="btn" data-act="cv-toggle">${ic('video', 'sm')} ${s.conceptVideo ? '개념 영상 닫기' : '개념 영상 보기'}</button>
      </div>
      ${s.conceptVideo ? `<div class="cs-video">
          <div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1&playsinline=1" title="${v.title}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
          <div class="cs-video-meta"><b>${v.title}</b><span>${v.ch} · ${v.len} · ${v.note}</span><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">유튜브에서 열기 ${ic('ext', 'sm')}</a></div>
        </div>` : ''}
      <button class="btn primary big" data-act="concept-next">${ic('play', 'sm')} 시작하기</button>
    </div>
  </div>`;
}

function storyHTML() {
  const s = session; const st = s.story;
  return `${lessonTop('오늘의 이야기')}
  ${replayBar('이야기 다시 듣기')}
  <div class="ls-body">
    <div class="story-stage card s-r">
      <div class="story-cover">${st.emoji}</div>
      <p class="story-kicker">오늘의 이야기 · ${s.age}세</p>
      <h2 class="story-title">${st.title}</h2>
      <div class="story-text">${st.text.map(t => `<p>${t}</p>`).join('')}</div>
      <div class="cs-actions center">
        <button class="btn" data-act="speak" data-say="${enc(st.text.join(' '))}" data-lang="ko-KR">${ic('speaker', 'sm')} 이야기 읽어 주기</button>
      </div>
    </div>
    <div class="story-actions">
      <button class="btn primary big" data-act="story-quiz">${ic('play', 'sm')} 다 읽었어요 · 3문제 풀기</button>
      <button class="btn" data-act="story-again">${ic('refresh', 'sm')} 한 번 더 읽기</button>
      <button class="btn" data-act="watch-done">다 봤어요! 도장 찍기</button>
    </div>
    <div class="ext-links">
      <span class="ext-l">더 보고 싶다면</span>
      <a class="ext-link" href="https://eunhee-log.github.io/english-books/" target="_blank" rel="noopener">${ic('book', 'sm')}<span><b>우리집 영어책 서랍</b><em>그림책·영어 영상 모아 보기</em></span>${ic('ext', 'sm')}</a>
      <a class="ext-link" href="https://eunhee-log.github.io/urijip-video/" target="_blank" rel="noopener">${ic('video', 'sm')}<span><b>우리집 영상서랍</b><em>엄마가 고른 영상만 골라 보기</em></span>${ic('ext', 'sm')}</a>
      <a class="ext-link" href="https://eunhee-log.github.io/kids-play/" target="_blank" rel="noopener">${ic('star', 'sm')}<span><b>우리집 놀이방</b><em>한글·영어·수학 놀이 18종</em></span>${ic('ext', 'sm')}</a>
    </div>
  </div>`;
}

function quizHTML() {
  const s = session; const q = currentQ(); const st = s.qstate;
  const opts = q.opts.map((o, i) => {
    let cls = '';
    if (o.ok && st.correct) cls = 'correct';
    else if (st.wrong.includes(i)) cls = 'wrong';
    else if (st.correct) cls = 'dim';
    return `<button class="opt ${cls}" data-act="option" data-i="${i}" ${st.correct || st.wrong.includes(i) ? 'disabled' : ''}>${o.h}</button>`;
  }).join('');
  const n = q.opts.length;
  const fb = st.correct
    ? `<div class="fb ok" role="status">${ic('check', 'sm')}<span><b>맞았어요!</b>${s.age > 5 && q.c ? ` ${q.c}${q.sub ? ' — ' + q.sub : ''}` : ''}</span></div>`
    : st.wrong.length
      ? `<div class="fb no" role="status">${ic('refresh', 'sm')}<span><b>괜찮아, 다시 골라 봐!</b>${s.age > 5 ? ' ' + q.hint : ''}</span></div>`
      : '';
  const nextLabel = s.idx + 1 >= s.qs.length ? '결과 보기' : '다음 문제';
  const think = q.subject === 'm' && /패턴|규칙|비교|도형|많고|길이|가르기|묶어|수직선|덧셈|뺄셈|시계/.test(q.c || '');
  return `${lessonTop()}
  ${replayBar('다시 듣기')}
  <div class="ls-body">
    <div class="qcard card s-${q.subject} ${s.age === 5 ? 'a5' : ''}">
      <div class="q-top">${badge(q.subject)}<span class="q-kind">${s.mode === 'review' ? '다시 도전' : `놀이 ${s.idx + 1}`}</span>
        ${think ? `<span class="think-tag">${ic('star', 'sm')} 생각 한 컷</span>` : ''}
        ${q.subject === 'e' && q.speak ? `<button class="listen-btn" data-act="speak" data-say="${enc(q.speak)}" data-lang="${q.lang || 'en-US'}">${ic('speaker', 'sm')} ${q.lang === 'en-US' ? '소리 듣기' : '낱말 듣기'}</button>` : ''}
      </div>
      <h2 class="q-text">${q.p}</h2>
      ${q.vis ? `<div class="q-vis">${q.vis}</div>` : ''}
      <div class="opts cols-${n}">${opts}</div>
      <div class="fb-wrap">${fb}</div>
      ${st.correct ? `<div class="q-next"><button class="btn primary big" data-act="next-q">${nextLabel} ${ic('arrow', 'sm')}</button></div>` : ''}
    </div>
  </div>`;
}

function resultHTML() {
  const s = session;
  if (s.mode === 'review') {
    const remaining = getWrong(s.child).length;
    return `${lessonTop('결과')}
    <div class="ls-body">
      <div class="result card">
        <div class="res-stamp s-r">${ic('refresh')}</div>
        <p class="res-kicker">헷갈린 문제 다시 풀기</p>
        <h2>${s.graduated > 0 ? `${s.graduated}개 문제를 졸업했어요!` : '한 번 더 풀어 보면 좋아요'}</h2>
        <div class="res-score"><b>${s.score}</b> / ${s.qs.length}<span>첫 시도 정답</span></div>
        <p class="res-msg">${remaining === 0 ? '헷갈린 문제를 모두 졸업했어요. 정말 멋져요!' : `아직 헷갈린 문제 ${remaining}개가 남아 있어요.`}</p>
        <div class="res-actions">
          <button class="btn primary big" data-act="lesson-exit">홈으로</button>
          ${remaining > 0 ? `<button class="btn" data-act="review-again">틀린 문제 더 풀기</button>` : ''}
        </div>
      </div>
    </div>`;
  }
  const s2 = SUBJ[s.subject];
  const isWatch = !!s.watch;
  const terms = [];
  s.qs.forEach(q => { if (q.c && !terms.find(t => t.c === q.c)) terms.push({ c: q.c, sub: q.sub || '' }); });
  const wrongList = s.wrongThis.length ? `<div class="res-wrong"><b>헷갈린 개념</b>${s.wrongThis.map(q => `<span>${q.c || '문제'}</span>`).join('')}<em>개념 도감에서 다시 볼 수 있어요.</em></div>` : '';
  const next = nextIncomplete(s.child, s.subject);
  const msg = s.score === s.qs.length ? '모두 첫 시도에 맞혔어요. 완벽해요!' : s.score >= Math.ceil(s.qs.length * 0.6) ? '잘했어요! 오늘의 도장을 받았어요.' : '끝까지 해냈어요! 틀린 문제는 다시 풀며 익혀요.';
  const extra = s.subject === 'r' && s.story ? `<div class="res-parent"><b>오늘의 가정 연계 질문</b><p>${s.story.parent}</p></div>
    <button class="btn" data-act="story-again">${ic('refresh', 'sm')} 같은 이야기 한 번 더 읽기</button>
    <div class="ext-links inline">
      <a class="ext-link" href="https://eunhee-log.github.io/english-books/" target="_blank" rel="noopener">${ic('book', 'sm')}<span><b>영어책 서랍</b></span>${ic('ext', 'sm')}</a>
      <a class="ext-link" href="https://eunhee-log.github.io/urijip-video/" target="_blank" rel="noopener">${ic('video', 'sm')}<span><b>영상서랍</b></span>${ic('ext', 'sm')}</a>
      <a class="ext-link" href="https://eunhee-log.github.io/kids-play/" target="_blank" rel="noopener">${ic('star', 'sm')}<span><b>놀이방</b></span>${ic('ext', 'sm')}</a>
    </div>` : '';
  return `${lessonTop('결과')}
  <div class="ls-body">
    <div class="result card s-${s.subject}">
      <div class="res-stamp s-${s.subject}">${ic('check')}</div>
      <p class="res-kicker">${s2.full} · ${s.age}세</p>
      <h2>${s.subject === 'r' ? '독서·생각 도장 획득!' : `${s2.name} 도장 획득!`}</h2>
      ${isWatch ? '' : `<div class="res-score"><b>${s.score}</b> / ${s.qs.length}<span>첫 시도 정답</span></div>`}
      <p class="res-msg">${isWatch ? '그림책·영상을 봤어요! 오늘의 독서 도장을 받았어요.' : msg}</p>
      ${terms.length ? `<div class="res-terms"><b>오늘 배운 것</b><div class="res-chips">${terms.map(t => `<span class="res-chip">${t.c}${t.sub ? `<em>${t.sub}</em>` : ''}</span>`).join('')}</div></div>` : ''}
      ${wrongList}
      ${extra}
      <div class="res-actions">
        ${next ? `<button class="btn primary big" data-act="next-subject" data-subj="${next}">다음 과목 · ${SUBJ[next].full} ${ic('arrow', 'sm')}</button>` : `<div class="res-all-done">${ic('check', 'sm')} 오늘의 4과목을 모두 끝냈어요!</div>`}
        <button class="btn" data-act="lesson-exit">홈으로</button>
      </div>
    </div>
  </div>`;
}

/* ---------- 레슨 액션 ---------- */
function answerOption(i) {
  const s = session; if (!s || s.stage !== 'quiz') return;
  const q = currentQ(); const st = s.qstate;
  if (st.correct || st.wrong.includes(i)) return;
  const ok = q.opts[i].ok;
  if (ok) {
    if (s.firstTry) {
      s.score += 1;
      if (s.mode === 'review') { removeWrong(s.child, q.id); s.graduated += 1; }
    }
    st.correct = true;
    sfx('ok');
    clearTimeout(autoSpeakTimer);
    speakSeq([{ t: '맞았어요!', lang: 'ko-KR' }]);
  } else {
    st.wrong.push(i);
    if (s.firstTry) {
      s.firstTry = false;
      s.wrongThis.push(q);
      if (s.mode === 'lesson') addWrong(s.child, q, q.subject, q.age);
      else {
        const list = getWrong(s.child); const hit = list.find(x => x.id === q.id);
        if (hit) { hit.tries = (hit.tries || 1) + 1; setWrong(s.child, list); }
      }
    }
    sfx('no');
    clearTimeout(autoSpeakTimer);
    speakSeq([{ t: '괜찮아. 다시 골라 봐.', lang: 'ko-KR' }]);
  }
  renderLesson();
}

function nextQuestion() {
  const s = session; if (!s) return;
  if (s.idx + 1 >= s.qs.length) finishSession();
  else {
    s.idx += 1; s.firstTry = true; s.qstate = { wrong: [], correct: false };
    renderLesson();
  }
}

function finishSession() {
  const s = session; const total = s.qs.length; const score = s.score;
  const elapsed = (Date.now() - s.startTs) / 1000;
  if (s.mode === 'lesson') {
    const dk = todayKey();
    const rec = getDay(s.child, dk);
    rec[s.subject] = { done: true, score, total, type: s.subject === 'r' ? 'story' : 'lesson', storyId: s.story ? s.story.id : null, at: Date.now() };
    rec.sec = Math.min(7200, (rec.sec || 0) + Math.round(elapsed));
    setDay(s.child, dk, rec);
    bumpStats(s.child, s.subject, score, total);
    if (s.subject === 'r') {
      markConcept(s.child, 'r', s.age);
      if (s.story) addLearned(s.child, { kind: 'story', subject: 'r', age: s.age, term: s.story.title, sub: s.story.summary, story: s.story.id, date: dk });
      s.story && s.story.qs.forEach(q => addLearned(s.child, { kind: 'term', subject: 'r', age: s.age, term: q.c, sub: s.story.title }));
    } else {
      markConcept(s.child, s.subject, s.age);
      s.qs.forEach(q => addLearned(s.child, { kind: 'term', subject: s.subject, age: s.age, term: q.c, sub: q.sub || '' }));
    }
    s.startTs = Date.now(); // 시간 중복 적립 방지
  } else {
    s.startTs = Date.now();
  }
  s.stage = 'result';
  renderLesson();
}

function finishReadingWatch() {
  const s = session; const dk = todayKey();
  const rec = getDay(s.child, dk);
  rec.r = { done: true, score: null, total: 0, type: 'watch', storyId: s.story.id, at: Date.now() };
  rec.sec = Math.min(7200, (rec.sec || 0) + Math.round((Date.now() - s.startTs) / 1000));
  setDay(s.child, dk, rec);
  if (s.story) {
    addLearned(s.child, { kind: 'story', subject: 'r', age: s.age, term: s.story.title, sub: s.story.summary, story: s.story.id, date: dk });
    s.story.qs.forEach(q => addLearned(s.child, { kind: 'term', subject: 'r', age: s.age, term: q.c, sub: s.story.title }));
  }
  markConcept(s.child, 'r', s.age);
  s.wrongThis = []; s.score = 0; s.qs = []; s.watch = true; s.stage = 'result';
  s.startTs = Date.now();
  renderLesson();
}

/* ============================================================
   1분 레벨 테스트 — "딱 맞는 놀이 찾기" (압박·타이머 없음)
   ============================================================ */
let diag = null;
let diagTimer = null;
const DIAG_ORDER = ['k', 'm', 'e'];
const DIAG_TOTAL_Q = DIAG_ORDER.length * 2;
const DIAG_LV_NAME = { 1: 'Lv.1 입문 · 5세', 2: 'Lv.2 기초 · 6세', 3: 'Lv.3 도약 · 예비초' };

function openDiag(child, retake) {
  const c = child || learner;
  stopSpeak();
  clearTimeout(diagTimer);
  diag = { child: c, retake: !!retake, stage: 'intro', step: 0, diff: 'mid', midOk: null, ans: null, levels: {}, spoke: null, _q: null, _key: '' };
  document.body.classList.add('ls-open');
  renderDiag();
}
function hideDiag() {
  clearTimeout(diagTimer);
  stopSpeak();
  diag = null;
  document.body.classList.remove('ls-open');
  const el = document.getElementById('diag'); if (el) { el.innerHTML = ''; el.classList.remove('open'); }
}
function closeDiag(skip) {
  const d = diag;
  if (skip && d && !d.retake) LS.set(K.diagSkip(d.child), true);
  hideDiag();
  render();
}
function diagCur() {
  if (!diag || diag.stage !== 'quiz') return null;
  const subj = DIAG_ORDER[diag.step];
  const key = subj + ':' + diag.diff;
  if (!diag._q || diag._key !== key) {
    const raw = DIAG[subj][diag.diff];
    const age = diag.diff === 'easy' ? 5 : diag.diff === 'mid' ? 6 : 7;
    diag._key = key;
    diag._q = prepareQ(Object.assign({ id: 'dg-' + subj + '-' + diag.diff }, raw), subj, age);
  }
  return diag._q;
}
function renderDiag() {
  const el = document.getElementById('diag'); if (!el || !diag) return;
  let html = '';
  if (diag.stage === 'intro') html = diagIntroHTML();
  else if (diag.stage === 'quiz') html = diagQuizHTML();
  else html = diagResultHTML();
  el.innerHTML = `<div class="ls-wrap diag-wrap">${html}</div>`;
  el.classList.add('open');
  window.scrollTo(0, 0);
  if (diag.stage === 'intro' && diag.spoke !== 'intro') {
    diag.spoke = 'intro';
    autoSpeak([{ t: '딱 맞는 놀이를 찾아볼까? 그림 놀이 여섯 개만 하면 돼.', lang: 'ko-KR' }]);
  } else if (diag.stage === 'quiz') {
    const key = diag.step + ':' + diag.diff;
    const q = diagCur();
    if (q && diag.spoke !== key) { diag.spoke = key; autoSpeak(q.audio); }
  } else if (diag.stage === 'result' && diag.spoke !== 'result') {
    diag.spoke = 'result';
    autoSpeak([{ t: `찾았어! 한글 ${diag.levels.k}단계, 수학 ${diag.levels.m}단계, 영어 ${diag.levels.e}단계야.`, lang: 'ko-KR' }]);
  }
}
function diagIntroHTML() {
  return `<div class="d-top">
      <button class="icon-btn" data-act="diag-close" aria-label="닫기">${ic('x')}</button>
      <span class="d-kicker">1분 레벨 테스트</span>
      <span class="d-count"></span>
    </div>
    <div class="diag-hero card">
      <div class="d-hero-ic">${ic('star')}</div>
      <h1>딱 맞는 놀이를<br>찾아볼까?</h1>
      <p>그림 놀이 <b>6개</b>만 하면 끝나요.<br>틀려도 괜찮아요!</p>
      <div class="d-subj-row">${['k', 'm', 'e'].map(sid => `<span class="d-subj s-${sid}">${badge(sid)}<b>2개씩</b></span>`).join('')}</div>
      <button class="btn primary big d-start" data-act="diag-begin">${ic('play')} 시작하기</button>
      ${diag.retake ? '' : `<button class="btn ghost d-skip" data-act="diag-skip">나중에 할게요</button>`}
    </div>`;
}
function diagQuizHTML() {
  const q = diagCur();
  const subj = q.subject;
  const st = diag.ans;
  const total = DIAG_TOTAL_Q;
  const qno = diag.step * 2 + (diag.diff === 'mid' ? 1 : 2);
  const prog = Math.round((qno - 1 + (st ? 1 : 0)) / total * 100);
  const opts = q.opts.map((o, i) => {
    let cls = '';
    if (st) { if (i === st.i) cls = st.ok ? 'correct' : 'wrong'; else cls = 'dim'; }
    return `<button class="opt ${cls}" data-act="diag-opt" data-i="${i}" ${st ? 'disabled' : ''}>${o.h}</button>`;
  }).join('');
  return `<div class="d-top">
      <button class="icon-btn" data-act="diag-close" aria-label="그만하기">${ic('x')}</button>
      <div class="d-title"><span class="badge b-${subj}">${SUBJ[subj].tab}</span><b>${SUBJ[subj].tab} 놀이</b></div>
      <div class="d-count">${qno} / ${total}</div>
    </div>
    <div class="ls-prog" aria-hidden="true"><i style="width:${prog}%"></i></div>
    ${replayBar('다시 듣기')}
    <div class="qcard card s-${subj} a5">
      <div class="q-top"><span class="q-kind">그림 · 소리 놀이</span></div>
      <h2 class="q-text">${q.p}</h2>
      ${q.vis ? `<div class="q-vis">${q.vis}</div>` : ''}
      <div class="opts cols-${q.opts.length}">${opts}</div>
      <div class="fb-wrap">${st ? `<div class="fb ${st.ok ? 'ok' : 'no'}" role="status">${ic(st.ok ? 'check' : 'refresh', 'sm')}<span>${st.ok ? '<b>좋아!</b>' : '<b>괜찮아, 다음에 또 만나!</b>'}</span></div>` : ''}</div>
    </div>`;
}
function diagResultHTML() {
  const lv = diag.levels;
  const row = (sid) => `<div class="dr-row s-${sid}"><span class="badge b-${sid}">${SUBJ[sid].tab}</span><b class="dr-lv">Lv.${lv[sid]}</b><span class="dr-name">${DIAG_LV_NAME[lv[sid]]}</span></div>`;
  return `<div class="d-top"><span class="d-kicker">1분 레벨 테스트</span></div>
    <div class="diag-res card">
      <div class="d-hero-ic ok">${ic('check')}</div>
      <h1>딱 맞는 놀이를 찾았어요!</h1>
      <p>${LEARNERS[diag.child]}에게 맞는 놀이가 준비됐어요.</p>
      <div class="dr-list">${row('k')}${row('m')}${row('e')}</div>
      <p class="dr-note">마음에 안 들면 학부모 탭에서 언제든 바꿀 수 있어요.</p>
      <button class="btn primary big d-start" data-act="diag-finish">${ic('play')} 시작하기</button>
      <button class="btn ghost d-skip" data-act="diag-retry">다시 해 볼래</button>
    </div>`;
}
function diagBegin() {
  if (!diag) return;
  stopSpeak();
  diag.stage = 'quiz'; diag.step = 0; diag.diff = 'mid'; diag.midOk = null; diag.ans = null; diag._q = null; diag._key = ''; diag.spoke = null;
  renderDiag();
}
function diagAnswer(i) {
  if (!diag || diag.stage !== 'quiz' || diag.ans) return;
  const q = diagCur();
  const ok = !!(q.opts[i] && q.opts[i].ok);
  diag.ans = { i, ok };
  sfx(ok ? 'ok' : 'no');
  clearTimeout(autoSpeakTimer);
  speakSeq([{ t: ok ? '좋아!' : '괜찮아! 다음 거 해 볼까?', lang: 'ko-KR' }]);
  renderDiag();
  clearTimeout(diagTimer);
  diagTimer = setTimeout(diagNext, 1150);
}
function diagNext() {
  if (!diag || diag.stage !== 'quiz') return;
  const subj = DIAG_ORDER[diag.step];
  const ok = !!(diag.ans && diag.ans.ok);
  if (diag.diff === 'mid') {
    diag.midOk = ok;
    diag.diff = ok ? 'hard' : 'easy';
    diag.ans = null; diag._q = null; diag._key = '';
    renderDiag();
    return;
  }
  let lv = 2;
  if (diag.midOk && ok) lv = 3;
  else if (!diag.midOk && !ok) lv = 1;
  diag.levels[subj] = lv;
  diag.step += 1;
  diag.diff = 'mid'; diag.midOk = null; diag.ans = null; diag._q = null; diag._key = '';
  if (diag.step >= DIAG_ORDER.length) { diag.stage = 'result'; diag.spoke = null; clearTimeout(diagTimer); renderDiag(); return; }
  renderDiag();
}
function diagFinish() {
  if (!diag) return;
  const c = diag.child;
  applyDiagLevels(c, diag.levels);
  learner = c; saveLearner();
  state.tab = 'home';
  hideDiag();
  render();
  toast('딱 맞는 놀이를 준비했어요');
}

/* ============================================================
   영상 모달 · 인쇄 · 탭
   ============================================================ */
function openVideo(sid, age) {
  const v = VIDEOS[sid][age]; if (!v) return;
  const m = document.getElementById('videoModal');
  m.innerHTML = `<div class="vm-card" role="dialog" aria-label="${v.title}">
    <div class="vm-head">
      <div>${badge(sid)}<b>${v.title}</b><span>${v.ch} · ${v.len}</span></div>
      <button class="icon-btn" data-act="video-close" aria-label="영상 닫기">${ic('x')}</button>
    </div>
    <div class="video-frame"><iframe id="vmFrame" src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1&playsinline=1" title="${v.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
    <div class="vm-foot"><span>${v.note}</span><span class="vm-actions"><button class="btn sm" data-act="video-replay">${ic('refresh', 'sm')} 한 번 더 보기</button><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">유튜브에서 열기 ${ic('ext', 'sm')}</a></span></div>
  </div>`;
  m.classList.add('open');
  document.body.classList.add('modal-open');
}
function closeVideo() {
  const m = document.getElementById('videoModal');
  const f = document.getElementById('vmFrame'); if (f) f.src = 'about:blank';
  m.classList.remove('open'); m.innerHTML = '';
  document.body.classList.remove('modal-open');
}

function fitSheet() {
  const wrap = document.getElementById('sheetWrap'); const sheet = document.getElementById('wsSheet');
  if (!wrap || !sheet) return;
  const avail = wrap.clientWidth;
  const w = 794;
  if (avail < w + 2) {
    const sc = Math.max(0.3, avail / w);
    wrap.style.justifyContent = 'flex-start';
    sheet.style.transform = `scale(${sc})`; sheet.style.transformOrigin = 'top left';
    sheet.style.marginBottom = `${-(sheet.offsetHeight * (1 - sc))}px`;
  }
  else {
    wrap.style.justifyContent = ''; sheet.style.transform = ''; sheet.style.marginBottom = '';
  }
}
function doPrint() {
  window.print();
}

/* ============================================================
   렌더 · 이벤트
   ============================================================ */
const TABS = [
  { id: 'home', label: '홈', icon: 'home' },
  { id: 'stamps', label: '도장판', icon: 'award' },
  { id: 'concepts', label: '개념·영상', icon: 'book' },
  { id: 'worksheet', label: '워크지', icon: 'print' },
  { id: 'parent', label: '학부모', icon: 'chart' },
];
function renderTabs() {
  const nav = document.getElementById('tabbar');
  nav.innerHTML = TABS.map(t => `<button class="tab ${state.tab === t.id ? 'on' : ''}" data-act="tab" data-tab="${t.id}" role="tab" aria-selected="${state.tab === t.id}">${ic(t.icon)}<span>${t.label}</span></button>`).join('');
}
function render() {
  renderTabs();
  const view = document.getElementById('view');
  let html = '';
  if (state.tab === 'home') html = renderHome();
  else if (state.tab === 'concepts') html = renderConcepts();
  else if (state.tab === 'stamps') html = renderStamps();
  else if (state.tab === 'parent') html = renderParent();
  else if (state.tab === 'worksheet') html = renderWorksheet();
  else html = renderSettings();
  view.className = `view view-${state.tab}`;
  view.innerHTML = html;
  if (state.tab === 'worksheet') requestAnimationFrame(fitSheet);
}
function setTab(tab) {
  state.tab = tab;
  window.scrollTo(0, 0);
  render();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const val = el.dataset.val;

  /* 전역 */
  if (act === 'tab') { setTab(el.dataset.tab); return; }
  if (act === 'learner') { learner = el.dataset.val === 'b' ? 'b' : 'a'; saveLearner(); state.wsAge = null; render(); return; }
  if (act === 'age') { ages[learner] = Number(val); saveAges(); state.wsAge = null; render(); return; }
  if (act === 'speak') { speak(decodeURIComponent(el.dataset.say || ''), el.dataset.lang || 'ko-KR'); return; }
  if (act === 'video') { openVideo(el.dataset.subj, Number(el.dataset.age)); return; }
  if (act === 'video-close') { closeVideo(); return; }
  if (act === 'video-replay') { const f = document.getElementById('vmFrame'); if (f) f.src = f.src; return; }

  /* 홈 · 개념 · 도장 · 리포트 */
  if (act === 'start') { startLesson(el.dataset.subj); return; }
  if (act === 'review') { startReview(el.dataset.child || null); return; }
  if (act === 'cfilter') { state.conceptFilter = val; render(); return; }
  if (act === 'go-worksheet') {
    const c = el.dataset.child || learner; learner = c; saveLearner();
    state.wsAge = ages[c]; state.tab = 'worksheet'; window.scrollTo(0, 0); render(); return;
  }

  /* 워크지 */
  if (act === 'wssub') { state.wsSubject = val; state.wsAge = null; render(); return; }
  if (act === 'wswrong') { state.wsWrong = !state.wsWrong; render(); return; }
  if (act === 'wsage') { state.wsAge = Number(val); render(); return; }
  if (act === 'wsreroll') { state.wsSeed += 1; render(); toast('새 조합으로 워크지를 만들었어요'); return; }
  if (act === 'wsprint') { doPrint(); return; }

  /* 학부모 · 레벨 */
  if (act === 'psub') { state.parentSub = val === 'settings' ? 'settings' : 'report'; window.scrollTo(0, 0); render(); return; }
  if (act === 'setlv') {
    const c = el.dataset.child === 'b' ? 'b' : 'a'; const sj = el.dataset.subj; const v = Number(val);
    setSubjectLevel(c, sj, v); render();
    toast(`${LEARNERS[c]} ${SUBJ[sj].tab} Lv.${v}로 바꿨어요`); return;
  }
  if (act === 'diag-open') { openDiag(learner, false); return; }
  if (act === 'diag-start') { openDiag(el.dataset.child || learner, true); return; }
  if (act === 'diag-begin') { diagBegin(); return; }
  if (act === 'diag-opt') { diagAnswer(Number(el.dataset.i)); return; }
  if (act === 'diag-close') { closeDiag(true); return; }
  if (act === 'diag-skip') { closeDiag(true); return; }
  if (act === 'diag-retry') { if (diag) openDiag(diag.child, diag.retake); return; }
  if (act === 'diag-finish') { diagFinish(); return; }

  /* 설정 */
  if (act === 'defage') {
    const a = Number(val); settings.defaultAge = a; ages.a = a; ages.b = a; saveSettings(); saveAges(); render(); toast(`연령 기본값을 ${a}세로 바꿨어요`); return;
  }
  if (act === 'sound') { settings.sound = !settings.sound; saveSettings(); render(); return; }
  if (act === 'goal') { settings.goalMin = Number(val); saveSettings(); render(); return; }
  if (act === 'reset-open') { state.resetOpen = true; render(); return; }
  if (act === 'reset-cancel') { state.resetOpen = false; render(); return; }
  if (act === 'reset-yes') {
    Object.keys(localStorage).filter(k => k.startsWith('wh_') && k !== K.settings && k !== K.age && k !== K.learner).forEach(k => LS.del(k));
    state.resetOpen = false; render(); toast('학습 기록을 모두 지웠어요'); return;
  }

  /* 레슨 */
  if (act === 'lesson-close') {
    if (!session) return;
    if (session.stage === 'result') { closeLesson(); return; }
    session.confirmQuit = true; renderLesson(); return;
  }
  if (act === 'quit-no') { if (session) { session.confirmQuit = false; renderLesson(); } return; }
  if (act === 'quit-yes') { closeLesson(); return; }
  if (act === 'cv-toggle') { if (session) { session.conceptVideo = !session.conceptVideo; renderLesson(); } return; }
  if (act === 'concept-next') {
    if (!session) return;
    stopSpeak();
    session.qs = pickQuestions(session.subject, session.age, 5);
    session.idx = 0; session.score = 0; session.firstTry = true; session.qstate = { wrong: [], correct: false };
    session.stage = 'quiz'; session.spoke = null;
    renderLesson(); return;
  }
  if (act === 'story-quiz') { startQuizFromStory(); return; }
  if (act === 'story-again') { replayStory(); return; }
  if (act === 'replay') { stopSpeak(); if (diag) speakSeq(diagCur() ? diagCur().audio : []); else if (session) speakSeq(lessonAudio()); return; }
  if (act === 'watch-done') { finishReadingWatch(); return; }
  if (act === 'option') { answerOption(Number(el.dataset.i)); return; }
  if (act === 'next-q') { nextQuestion(); return; }
  if (act === 'next-subject') { startLesson(el.dataset.subj, { prevSubj: session ? session.subject : null }); return; }
  if (act === 'lesson-exit') { closeLesson(); return; }
  if (act === 'review-again') { const c = session ? session.child : learner; startReview(c); return; }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const vm = document.getElementById('videoModal');
    if (vm && vm.classList.contains('open')) { closeVideo(); return; }
    if (session && session.stage === 'quiz' && e.target.tagName !== 'BUTTON') {
      const q = currentQ(); if (q && /^[1-4]$/.test(e.key)) { /* 숫자 키 없음 */ }
    }
  }
  if (session && session.stage === 'quiz' && e.key === 'Enter' && session.qstate.correct) { nextQuestion(); }
});
window.addEventListener('resize', () => { if (state.tab === 'worksheet') fitSheet(); });

/* 시작 */
render();
if (!diagDone(learner) && !diagSkipped(learner)) openDiag(learner, false);
