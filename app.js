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
function pickVoice(lang) {
  let vs = [];
  try { vs = window.speechSynthesis && window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : []; } catch (e) { vs = []; }
  const norm = (x) => (x.lang || '').replace('_', '-').toLowerCase();
  const want = lang.toLowerCase();
  const exact = vs.filter(x => norm(x) === want);
  if (want.indexOf('en') === 0) {
    const pref = ['Google US English', 'Samantha', 'Alex', 'Ava', 'Allison', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Guy', 'Microsoft Zira'];
    for (const p of pref) { const hit = exact.find(v => (v.name || '').indexOf(p) >= 0); if (hit) return hit; }
    if (exact.length) return exact[0];
  } else {
    const pr = exact.find(v => /Yuna|Google 한국의|Korean|한국/i.test(v.name || ''));
    if (pr) return pr;
    if (exact.length) return exact[0];
  }
  return vs.find(x => norm(x).indexOf(want.slice(0, 2)) === 0) || null;
}
function speakSeq(seq, opts = {}) {
  const done = () => { if (opts && typeof opts.onend === 'function') { const f = opts.onend; opts.onend = null; f(); } };
  if (!settings.sound) { done(); return; }
  if (!seq || !seq.length) { done(); return; }
  try {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') { done(); return; }
    const synth = window.speechSynthesis;
    if (opts.interrupt !== false) synth.cancel();
    const vs = synth.getVoices ? synth.getVoices() : [];
    let last = null;
    seq.forEach((it, idx) => {
      if (!it || !it.t) return;
      const u = new SpeechSynthesisUtterance(it.t);
      const lang = it.lang || 'ko-KR';
      u.lang = lang;
      u.rate = it.rate != null ? it.rate : (lang.indexOf('en') === 0 ? 0.8 : 0.95);
      u.pitch = it.pitch != null ? it.pitch : 1.05;
      const v = pickVoice(lang) || vs.find(x => x.lang === lang) || vs.find(x => x.lang && x.lang.replace('_', '-').indexOf(lang.slice(0, 2)) === 0);
      if (v) u.voice = v;
      if (typeof it.onstart === 'function') u.onstart = it.onstart;
      if (idx === seq.length - 1) {
        last = u;
        u.onend = () => { done(); };
        u.onerror = () => { done(); };
      }
      synth.speak(u);
    });
    if (!last) done();
  } catch (e) { done(); }
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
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
   홈 (v4 — 루루 탐험대 동화풍)
   ============================================================ */
const HOME_EMOJI = { k: '📖', m: '🔢', e: '🎈', r: '🌈' };
function renderHome() {
  const doneFlag = diagDone(learner) && lv4Done(learner);
  const rec = getLv4(learner);

  const hero = `<section class="lulu-hero card" aria-label="루루 탐험대 소개">
      <div class="lulu-banner-wrap"><img class="lulu-banner" src="assets/lulu_banner.webp" alt="탐험 모자를 쓴 토끼 루루와 아기 사자 친구가 종이비행기와 별 사이에서 웃고 있어요" width="1600" height="400" decoding="async"></div>
      <div class="lulu-copy">
        <span class="lulu-kick">루루 탐험대 · 오늘의 15분 홈스쿨</span>
        <h2>루루랑 오늘도<br>신나는 탐험 한 칸!</h2>
        <p>한글 · 수학 · 영어 · 독서를 그림과 소리로 놀며 배워요.<br>하루 15분, 엄마아빠와 함께하는 작은 탐험이에요.</p>
        ${!doneFlag ? `<button class="btn primary big lt-hero-btn" data-act="diag-open">${ic('star', 'sm')} 레벨 체크 시작하기</button>
          <span class="lulu-note">부모님 체크 + 아이와 5분 확인 놀이 · 의료 진단 아님, 가정 성장 참고용</span>`
        : `<div class="lulu-chips">${LEVEL_CHECK.areas.map(a => `<span class="lulu-chip s-${a.id}"><b>${a.name}</b> ${rec.areas[a.id] ? rec.areas[a.id].stage : '-'}단계</span>`).join('')}</div>
          <div class="lulu-hero-btns">
            <button class="btn primary big lt-hero-btn" data-act="diag-open">${ic('refresh', 'sm')} 레벨 체크 다시 하기</button>
            <button class="btn" data-act="lv-view">${ic('book', 'sm')} 레벨 체크 리포트 보기</button>
          </div>`}
      </div>
    </section>`;

  const cards = ORDER.map(sid => {
    const s = SUBJ[sid];
    const effAge = subjAgeOf(learner, sid);
    const lv = levelOf(learner, sid);
    const ok = isDone(learner, sid);
    const line = (s.today && s.today[effAge]) || s.desc[effAge] || '';
    const say = `${s.name} ${lv}단계. ${line}. 시작하려면 시작하기를 눌러 봐.`;
    return `<article class="kc card s-${sid} ${ok ? 'done' : ''}">
      <div class="kc-top">
        <span class="kc-emo" aria-hidden="true">${HOME_EMOJI[sid] || '✨'}</span>
        <div class="kc-tags"><span class="badge b-${sid}">${s.tab}</span><span class="lv-badge ${doneFlag ? 'rec' : ''}">Lv.${lv}${doneFlag ? ' 추천' : ''}</span></div>
      </div>
      <div class="kc-name">${s.name}</div>
      <div class="kc-line">${line}</div>
      <div class="kc-actions">
        <button class="kc-listen" data-act="speak" data-say="${enc(say)}" data-lang="ko-KR" aria-label="${s.name} 듣기">${ic('speaker')}<span>듣기</span></button>
        <button class="kc-go ${ok ? 'again' : ''}" data-act="start" data-subj="${sid}">${ok ? `${ic('check')}<span>한 번 더</span>` : `${ic('play')}<span>시작하기</span>`}</button>
      </div>
    </article>`;
  }).join('');

  const age = curAge();
  const shelf = STORIES[age].map(st => {
    const art = BOOK_ART[st.id];
    const cover = art
      ? `<img class="bk-img" src="${art}" alt="" loading="lazy" decoding="async">`
      : sceneSVG(BOOK_SCENES[st.id] && BOOK_SCENES[st.id][0]);
    return `<button class="bk-cover" data-act="open-story" data-age="${age}" data-id="${st.id}" aria-label="${st.title} 그림책 읽기">
      <span class="bk-art">${cover}</span>
      <span class="bk-meta"><b>${st.title}</b><span>${st.emoji} ${st.text.length}쪽 · 한 문장씩 따라 읽기</span></span>
    </button>`;
  }).join('');
  const thinkDefs = [
    { kind: 'sudoku', e: '🔢', title: '4×4 그림 스도쿠', sub: '그림으로 빈칸 채우기' },
    { kind: 'go', e: '⚫', title: '미니 바둑', sub: '따먹기 · AI · 2인 대결' },
    { kind: 'chess', e: '♞', title: '미니 체스', sub: '말 움직이기 퍼즐' },
    { kind: 'creator', e: '✏️', title: '이야기 만들기', sub: '고르고 그려서 나만의 그림책' },
  ];
  const thinkCards = thinkDefs.map(c => {
    const w = PLAY_WHY[c.kind] || { tag: '', srcShort: '', why: '' };
    return `<button class="play-card card why-card" data-act="open-play" data-play="${c.kind}" aria-label="${c.title} 열기">
      <span class="ply-top"><span class="ply-why-tag">${w.tag}</span><span class="ply-src">${w.srcShort}</span></span>
      <span class="ply-why"><b>왜 넣었나요?</b> ${w.why}</span>
      <span class="ply-main">
        <span class="ply-ic" aria-hidden="true">${c.e}</span>
        <span class="ply-t"><b>${c.title}</b><span>${c.sub}</span></span>
        <span class="ply-go">${ic('arrow', 'sm')}</span>
      </span>
    </button>`;
  }).join('');

  return `
  <header class="kid-top">
    <div class="kid-brand"><span class="mark" aria-hidden="true">${ic('home')}</span><h1>오늘의 15분 홈스쿨</h1><span class="brand-tag">루루 탐험대</span></div>
    ${learnerSwitch()}
  </header>
  ${hero}
  <div class="kid-sub"><h2>오늘 할 놀이</h2><span>하루 15분 · 과목마다 딱 맞는 단계로</span></div>
  <div class="kc-grid">${cards}</div>
  <div class="kid-sub"><h2>읽어 주는 그림책</h2><span>한 문장씩 불이 켜지며 읽어 줘요</span></div>
  <div class="bk-shelf">${shelf}</div>
  <div class="kid-sub"><h2>생각 놀이터</h2><span>스도쿠 · 바둑 · 체스 · 이야기 — 왜 넣었는지와 연구 근거를 함께 적었어요</span></div>
  <div class="play-grid">${thinkCards}</div>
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

const natVideos = (cat) => {
    const c = NATIVE_VIDEOS[cat];
    return `<div class="nv-cat">
      <div class="nv-head"><b>${c.icon} ${c.label}</b><span>${c.sub}</span></div>
      <div class="nv-grid">${c.items.map(v => `<button class="nv-card" data-act="clip" data-cat="${cat}" data-vid="${v.id}" aria-label="${c.label} 영상 ${v.title} 보기">
        <span class="nv-thumb"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" onerror="this.style.display='none'"><span class="vc-play">${ic('play')}</span><span class="vc-len">${v.len}</span></span>
        <span class="nv-meta"><b>${v.title}</b><span>${v.ch}</span><em>${v.note}</em></span>
      </button>`).join('')}</div>
    </div>`;
  };
  const nativeVideosHtml = `<section class="sec"><h2>원어민 미술 · 원어민 뮤지컬</h2><span>검증된 공식 채널 영상만 담았어요 · 영어로 듣고 따라 해요</span></section>
  <div class="nv-wrap">${natVideos('art')}${natVideos('musical')}${natVideos('read')}</div>`;

  const filterBtn = (val, label) => `<button class="chip ${f === val ? 'on' : ''}" data-act="cfilter" data-val="${val}" aria-pressed="${f === val}">${label}</button>`;

  return `
  ${vhead('book', '개념 도감', `${LEARNERS[learner]} · ${age}세가 배운 낱말·원리·표현을 언제든 다시 봐요`, learnerSwitch())}
  <div class="chip-row">${filterBtn('all', '전체')}${filterBtn('k', '국어')}${filterBtn('m', '수학')}${filterBtn('e', '영어')}${filterBtn('r', '독서')}</div>

  <section class="sec"><h2>개념 영상</h2><span>${age}세 추천 · 1~5분 영상 · 같은 영상 세 번 반복해 보세요</span></section>
  <div class="video-strip">${subs.map(sid => videoCard(sid, age)).join('')}</div>

  ${f === 'e' || f === 'all' ? nativeEnglishHTML(age) : ''}

  ${f !== 'e' && f !== 'r' ? (() => { const tq = QB.m[age].filter(q => q.vis && /패턴|규칙|비교|도형|많고|길이|가르기|묶어|수직선|덧셈|뺄셈|시계/.test(q.c || '')).slice(0, 3); return tq.length ? `<section class="sec"><h2>생각 한 컷</h2><span>규칙 · 짝 찾기 · 길이 비교 — 그림으로 생각해요</span></section>
  <div class="think-grid">${tq.map(q => `<article class="think-card card s-m"><span class="think-tag">${ic('star', 'sm')} 생각 한 컷</span><div class="think-vis">${q.vis}</div><p>${plainText(q.p)}</p></article>`).join('')}</div>` : ''; })() : ''}

  ${conceptCards ? `<section class="sec"><h2>${age}세 개념 카드</h2><span>10초면 다시 떠올려요</span></section>
  <div class="concept-grid">${conceptCards}</div>` : ''}

  ${nativeVideosHtml}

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
  const rec = getLv4(id);
  const sv = rec ? socialVerdict(rec.social) : null;
  const rows = ORDER.map(sid => {
    const cur = levelOf(id, sid);
    const btn = (v) => `<button class="lv-btn ${cur === v ? 'on' : ''}" data-act="setlv" data-child="${id}" data-subj="${sid}" data-val="${v}" aria-pressed="${cur === v}">Lv.${v}</button>`;
    return `<div class="lv-row">
        <span class="lv-subj"><span class="gl-dot s-${sid}"></span><b>${SUBJ[sid].name}</b></span>
        <div class="lv-seg" role="group" aria-label="${LEARNERS[id]} ${SUBJ[sid].tab} 레벨">${btn(1)}${btn(2)}${btn(3)}</div>
      </div>`;
  }).join('');
  const mini = rec ? `<div class="lv4-mini">
      ${LEVEL_CHECK.areas.map(a => { const r = rec.areas[a.id] || {}; const st = a.stages[(r.stage || 2) - 1]; return `<div class="lvm-row s-${a.id}"><span class="lvm-name">${a.name}</span><b>${r.stage || '-'}단계</b><em>${st.name}</em></div>`; }).join('')}
      <div class="lvm-row s-soc"><span class="lvm-name">사회성</span><b>${sv && sv.consult ? '상담 권장 신호' : '걱정 없음'}</b><em>K-DST 추가 신호 자주 ${sv ? sv.freq : 0}개 · 아직 어려워요 ${sv ? sv.hard : 0}개</em></div>
      <div class="lv4-mini-ops">
        <button class="btn sm" data-act="lv-view" data-child="${id}">${ic('book', 'sm')} 리포트 보기</button>
        <button class="btn sm" data-act="lv-print" data-child="${id}">${ic('print', 'sm')} 리포트 인쇄·저장</button>
      </div>
    </div>` : '';
  return `<div class="lv-card card ${learner === id ? 'on' : ''}">
    <div class="lv-head"><span class="lv-who">${ic(id === 'a' ? 'star' : 'moon', 'sm')}${LEARNERS[id]}</span><span class="lv-state">${rec ? '레벨 체크 완료' : (done ? '진단 완료' : `진단 전 · 기본 Lv.${ages[id] - 4}`)}</span></div>
    ${rows}
    ${mini}
    <div class="lv-foot"><button class="btn sm" data-act="diag-start" data-child="${id}">${ic('refresh', 'sm')} ${rec ? '레벨 체크 다시 하기' : '레벨 체크 하기'}</button></div>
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
  stopSpeak(); stopReaderTimers();
  session = {
    mode: 'lesson', child: learner, subject, age, stage: subject === 'r' ? 'story' : 'concept',
    qs: [], idx: 0, score: 0, firstTry: true, qstate: { wrong: [], correct: false }, wrongThis: [],
    startTs: Date.now(), confirmQuit: false, conceptVideo: false, story: null, style: subject === 'r' ? 'story' : 'quiz',
    prevSubj: opts.prevSubj || null, spoke: null, watch: false,
    page: 0, rdSpeed: settings.rdSpeed || 'normal', rdAuto: settings.rdAuto !== false, mybook: null,
  };
  if (subject === 'r') {
    const arr = STORIES[age];
    session.story = opts.storyId ? (arr.find(x => x.id === opts.storyId) || arr[0]) : arr[Math.floor(Math.random() * arr.length)];
  }
  document.body.classList.add('ls-open');
  renderLesson();
}
function startStory(age, storyId) {
  const a = Number(age) || curAge();
  const list = STORIES[a] || STORIES[curAge()];
  const st = list.find(x => x.id === storyId) || list[0];
  stopSpeak(); stopReaderTimers();
  session = {
    mode: 'lesson', child: learner, subject: 'r', age: a, stage: 'story',
    qs: [], idx: 0, score: 0, firstTry: true, qstate: { wrong: [], correct: false }, wrongThis: [],
    startTs: Date.now(), confirmQuit: false, conceptVideo: false, story: st, style: 'story',
    prevSubj: null, spoke: null, watch: false, page: 0,
    rdSpeed: settings.rdSpeed || 'normal', rdAuto: settings.rdAuto !== false, mybook: null,
  };
  document.body.classList.add('ls-open');
  renderLesson();
}
function startMyBookRead(book) {
  stopSpeak(); stopReaderTimers();
  session = {
    mode: 'mystory', child: learner, subject: 'r', age: curAge(), stage: 'story',
    qs: [], idx: 0, score: 0, firstTry: true, qstate: { wrong: [], correct: false }, wrongThis: [],
    startTs: Date.now(), confirmQuit: false, conceptVideo: false, story: null, mybook: book, style: 'story',
    prevSubj: null, spoke: null, watch: false, page: 0,
    rdSpeed: settings.rdSpeed || 'normal', rdAuto: settings.rdAuto !== false,
  };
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
  stopSpeak(); stopReaderTimers();
  session.stage = 'story'; session.qs = []; session.watch = false; session.spoke = null; session.page = 0;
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
  stopSpeak(); stopReaderTimers();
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
      <div class="ls-title">${badge(sid)}<b>${s.mode === 'review' ? '헷갈린 문제 다시 풀기' : (s.mode === 'mystory' ? '내가 만든 그림책' : SUBJ[s.subject].name)}</b><span class="ls-mode">${s.mode === 'review' ? '맞히면 졸업' : (s.mode === 'mystory' ? '내 책장' : `Lv.${s.age - 4}`)}</span></div>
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
  else if (s.stage === 'story' && s.spoke !== 'story-' + s.page) { s.spoke = 'story-' + s.page; clearTimeout(autoSpeakTimer); autoSpeakTimer = setTimeout(() => readerStart(), 300); }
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
    ${s.subject === 'e' ? nativeEnglishHTML(s.age) : ''}
  </div>`;
}

function storyHTML() {
  const s = session; const bk = readerBook(s); const n = bk.pages.length; const pg = bk.pages[s.page] || bk.pages[0];
  const last = s.page >= n - 1;
  const sents = splitSentences(pg.text);
  const bookArt = !pg.img && !bk.custom ? BOOK_ART[bk.id] : null;
  const visual = pg.img
    ? `<img class="rd-img" src="${pg.img}" alt="그림책 삽화">`
    : bookArt
      ? `<img class="rd-img rd-img3d" src="${bookArt}" alt="${esc(bk.title)} 그림책 삽화">`
      : sceneSVG(pg.scene || (s.mybook ? myStoryScene(s.mybook.sel, s.page) : null));
  const saved = s.mybook && getMyBooks(s.child).some(b => b.id === s.mybook.id);
  let finish = '';
  if (last) {
    if (bk.custom) {
      finish = `<div class="rd-finish card">
        <div class="rd-fin-h"><b>${bk.emoji} 다 읽었어요!</b><span>${saved ? '내 책장에 저장된 그림책이에요' : '마음에 들면 내 책장에 저장해 두고 언제든 다시 읽어요'}</span></div>
        <p class="rd-draw">${ic('star', 'sm')} <b>그림으로 그려 볼까요?</b> 종이에 오늘의 장면을 그려 보세요!</p>
        <div class="rd-fin-btns">
          ${saved ? `<span class="rd-saved">${ic('check', 'sm')} 내 책장에 저장됨</span>` : `<button class="btn primary big" data-act="mybook-save">${ic('book', 'sm')} 내 책장에 저장</button>`}
          <button class="btn big" data-act="watch-done">다 읽었어요! 도장 찍기</button>
          <button class="btn" data-act="rd-first">${ic('refresh', 'sm')} 처음부터 다시</button>
        </div>
      </div>`;
    } else {
      finish = `<div class="rd-finish card">
        <div class="rd-fin-h"><b>${bk.emoji} 다 읽었어요!</b><span>이야기를 잘 이해했는지 3문제로 확인해 볼까요?</span></div>
        <div class="rd-fin-btns">
          <button class="btn primary big" data-act="story-quiz">${ic('play', 'sm')} 3문제 풀기</button>
          <button class="btn big" data-act="watch-done">다 봤어요! 도장 찍기</button>
          <button class="btn" data-act="rd-first">${ic('refresh', 'sm')} 한 번 더 읽기</button>
        </div>
        <div class="ext-links">
          <span class="ext-l">더 보고 싶다면</span>
          <a class="ext-link" href="https://eunhee-log.github.io/english-books/" target="_blank" rel="noopener">${ic('book', 'sm')}<span><b>우리집 영어책 서랍</b><em>그림책·영어 영상 모아 보기</em></span>${ic('ext', 'sm')}</a>
          <a class="ext-link" href="https://eunhee-log.github.io/urijip-video/" target="_blank" rel="noopener">${ic('video', 'sm')}<span><b>우리집 영상서랍</b><em>엄마가 고른 영상만 골라 보기</em></span>${ic('ext', 'sm')}</a>
          <a class="ext-link" href="https://eunhee-log.github.io/kids-play/" target="_blank" rel="noopener">${ic('star', 'sm')}<span><b>우리집 놀이방</b><em>한글·영어·수학 놀이 18종</em></span>${ic('ext', 'sm')}</a>
        </div>
      </div>`;
    }
  }
  return `${lessonTop(`그림책 ${s.page + 1} / ${n}`)}
  <div class="ls-body reader-body">
    <div class="reader card s-r">
      <div class="rd-stage">${visual}</div>
      <div class="rd-read">
        <div class="rd-title-row">
          <span class="rd-book">${bk.emoji}</span>
          <b class="rd-title">${esc(bk.title)}</b>
          <span class="rd-lamp" id="rdLamp"><i></i><span>따라 읽기</span></span>
        </div>
        <p class="rd-text" id="rdText">${sents.map((t, i) => `<span class="rd-sent" data-si="${i}">${esc(t)}</span>`).join(' ')}</p>
        <div class="rd-dots" aria-hidden="true">${bk.pages.map((_, i) => `<i class="${i === s.page ? 'on' : (i < s.page ? 'past' : '')}"></i>`).join('')}</div>
      </div>
    </div>
    <div class="rd-ctrls">
      <button class="rd-nav prev" data-act="rd-prev" ${s.page === 0 ? 'disabled' : ''} aria-label="이전 쪽">${ic('arrow', 'flip')}<span>이전 쪽</span></button>
      <div class="rd-mid">
        <button class="btn rd-replay" data-act="rd-replay">${ic('speaker', 'sm')} 다시 읽기</button>
        <div class="seg rd-speed" role="group" aria-label="읽는 속도">
          <button class="seg-btn ${s.rdSpeed === 'slow' ? 'on' : ''}" data-act="rd-speed" data-val="slow" aria-pressed="${s.rdSpeed === 'slow'}">천천히</button>
          <button class="seg-btn ${s.rdSpeed !== 'slow' ? 'on' : ''}" data-act="rd-speed" data-val="normal" aria-pressed="${s.rdSpeed !== 'slow'}">보통</button>
        </div>
      </div>
      <button class="rd-nav next" data-act="rd-next" ${last ? 'disabled' : ''} aria-label="다음 쪽"><span>다음 쪽</span>${ic('arrow')}</button>
    </div>
    <div class="rd-opts">
      <button class="switch rd-auto ${s.rdAuto ? 'on' : ''}" data-act="rd-auto" role="switch" aria-checked="${s.rdAuto}"><i></i><span>자동 넘기기 ${s.rdAuto ? '켜짐' : '꺼짐'}</span></button>
      <span class="rd-hint">한 문장씩 불이 켜지며 읽어 줘요</span>
    </div>
    ${finish}
  </div>`;
}

function readerBook(s) {
  if (s.mybook) {
    return { title: s.mybook.title, emoji: s.mybook.emoji || '📖', pages: s.mybook.pages, custom: true, id: s.mybook.id };
  }
  const st = s.story;
  const pages = st.text.map((t, i) => ({ text: t, scene: (BOOK_SCENES[st.id] || [])[i] || null }));
  return { title: st.title, emoji: st.emoji, pages, custom: false, id: st.id };
}
function splitSentences(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return [''];
  const parts = t.match(/[^.!?…]+[.!?…]+["'”’)]*|[^.!?…]+$/g);
  const out = (parts || [t]).map(x => x.trim()).filter(Boolean);
  return out.length ? out : [t];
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
  const bkTitle = s.mybook ? s.mybook.title : (s.story ? s.story.title : '이야기');
  const bkId = s.mybook ? s.mybook.id : (s.story ? s.story.id : null);
  rec.r = { done: true, score: null, total: 0, type: 'watch', storyId: bkId, at: Date.now() };
  rec.sec = Math.min(7200, (rec.sec || 0) + Math.round((Date.now() - s.startTs) / 1000));
  setDay(s.child, dk, rec);
  addLearned(s.child, { kind: 'story', subject: 'r', age: s.age, term: bkTitle, sub: s.mybook ? '내가 만든 이야기' : (s.story ? s.story.summary : ''), story: bkId, date: dk });
  if (s.story) {
    s.story.qs.forEach(q => addLearned(s.child, { kind: 'term', subject: 'r', age: s.age, term: q.c, sub: s.story.title }));
  }
  markConcept(s.child, 'r', s.age);
  s.wrongThis = []; s.score = 0; s.qs = []; s.watch = true; s.stage = 'result';
  s.startTs = Date.now();
  renderLesson();
}

/* ============================================================
   v4 — 레벨 체크 (루루 탐험대)
   ① 부모 체크리스트 → ② 아이와 확인 미니 문제 → ③ 사회성·상호작용(영검 K-DST)
   · 의료 진단·서열화 아님 · 가정 성장 참고용 · wh_lv4_{아이} 저장
   ============================================================ */
const K4 = { lv4: (c) => `wh_lv4_${c}` };
const LV4_TOTAL_STEPS = 5; // 한글 · 수학 · 영어 · 말하기·어휘 · 사회성
const LV4_PARENT_OPTS = [{ v: 2, l: '예' }, { v: 1, l: '가끔' }, { v: 0, l: '아직' }];
let diag = null;
let diagTimer = null;

function getLv4(child) { const r = LS.get(K4.lv4(child || learner), null); return r && r.areas ? r : null; }
function lv4Done(child) { return !!getLv4(child); }
function lv4Area(id) { return LEVEL_CHECK.areas.find(a => a.id === id); }
function lv4ParentStage(sum, max) {
  const r = max ? sum / max : 0;
  if (r < 0.25) return 1;
  if (r < 0.5) return 2;
  if (r < 0.8) return 3;
  return 4;
}
function socialVerdict(soc) {
  const b = (soc && soc.basic) || [], x = (soc && soc.extra) || [];
  const good = b.filter(v => v === 0).length;
  const someB = b.filter(v => v === 1).length;
  const hard = b.filter(v => v === 2).length;
  const someX = x.filter(v => v === 1).length;
  const freq = x.filter(v => v === 2).length;
  const filled = b.length === SOCIAL_CHECK.basic.length && x.length === SOCIAL_CHECK.extra.length && b.every(v => v !== null && v !== undefined) && x.every(v => v !== null && v !== undefined);
  return { good, someB, hard, someX, freq, consult: freq >= 1 || hard >= 3, filled };
}
function lv4SpeakSummary(areas) {
  const nm = (id, label) => `${label} ${areas[id] ? areas[id].stage : '-'}단계`;
  return `레벨 체크 결과야. ${nm('k', '한글')}, ${nm('m', '수학')}, ${nm('e', '영어')}, ${nm('sp', '말하기')}.`;
}
function openDiag(child, retake) {
  const c = child || learner;
  stopSpeak(); clearTimeout(diagTimer);
  diag = { child: c, retake: !!retake, saved: null, stage: 'intro', areaIdx: 0, answers: {}, parentScores: {}, results: {}, probe: null, social: { basic: [], extra: [] }, spoke: null };
  document.body.classList.add('ls-open');
  renderDiag();
}
function openLv4Report(child) {
  const c = child || learner; const rec = getLv4(c);
  if (!rec) { openDiag(c, true); return; }
  stopSpeak(); clearTimeout(diagTimer);
  diag = { child: c, retake: true, saved: rec, stage: 'result', areaIdx: LEVEL_CHECK.areas.length, answers: {}, parentScores: {},
    results: JSON.parse(JSON.stringify(rec.areas)), probe: null, spoke: 'result',
    social: { basic: ((rec.social && rec.social.basic) || []).slice(), extra: ((rec.social && rec.social.extra) || []).slice() } };
  document.body.classList.add('ls-open');
  renderDiag();
}
function hideDiag() {
  clearTimeout(diagTimer); stopSpeak();
  diag = null;
  document.body.classList.remove('ls-open');
  const el = document.getElementById('diag'); if (el) { el.innerHTML = ''; el.classList.remove('open'); }
}
function closeDiag(skip) {
  const d = diag;
  if (skip && d && !d.retake && !d.saved) LS.set(K.diagSkip(d.child), true);
  hideDiag();
  render();
}
function diagCur() {
  if (!diag || diag.stage !== 'probe' || !diag.probe) return null;
  const p = diag.probe; const area = lv4Area(p.areaId); const q = area.probes[p.stage];
  const audio = q.audio || [{ t: q.read || (plainText(q.p) + ' ' + (q.opts || []).map(plainText).join(', ')), lang: 'ko-KR' }];
  return Object.assign({}, q, { areaId: p.areaId, stageNo: p.stage, areaName: area.name, audio });
}
function diagAudio() { const q = diagCur(); return q ? q.audio : []; }
function diagProgress() {
  if (!diag) return 0;
  let x = 0;
  if (diag.stage === 'result') x = LV4_TOTAL_STEPS;
  else if (diag.stage === 'social') x = 4;
  else if (diag.stage === 'areadone') x = diag.areaIdx + 0.85;
  else if (diag.stage === 'probe') x = diag.areaIdx + 0.5;
  else x = diag.areaIdx;
  return Math.max(0, Math.min(100, Math.round(x / LV4_TOTAL_STEPS * 100)));
}
function diagTop(kick, right, closeAct) {
  return `<div class="d-top">
      <button class="icon-btn" data-act="${closeAct || 'diag-close'}" aria-label="닫기">${ic('x')}</button>
      <span class="d-kicker">${kick}</span>
      <span class="d-count">${right || ''}</span>
    </div>`;
}
function renderDiag() {
  const el = document.getElementById('diag'); if (!el || !diag) return;
  let html = '';
  if (diag.stage === 'intro') html = lvIntroHTML();
  else if (diag.stage === 'parent') html = lvParentHTML();
  else if (diag.stage === 'probe') html = lvProbeHTML();
  else if (diag.stage === 'areadone') html = lvAreaDoneHTML();
  else if (diag.stage === 'social') html = lvSocialHTML();
  else html = lvResultHTML();
  el.innerHTML = `<div class="ls-wrap diag-wrap v4diag">${html}</div>`;
  el.classList.add('open');
  if (el.scrollTo) el.scrollTo(0, 0);
  if (diag.stage === 'intro' && diag.spoke !== 'intro') {
    diag.spoke = 'intro';
    autoSpeak([{ t: '루루 탐험대 레벨 체크. 부모님이 먼저 체크하고, 아이와 함께 확인 놀이를 해 볼까?', lang: 'ko-KR' }]);
  } else if (diag.stage === 'probe') {
    const q = diagCur();
    const key = `${diag.areaIdx}:${diag.probe.stage}:${diag.probe.count || 0}`;
    if (q && q.type !== 'talk' && diag.spoke !== key) { diag.spoke = key; autoSpeak(q.audio); }
  } else if (diag.stage === 'result' && diag.spoke !== 'result') {
    diag.spoke = 'result';
    autoSpeak([{ t: lv4SpeakSummary(diag.results), lang: 'ko-KR' }]);
  }
}
function lvIntroHTML() {
  return `${diagTop('루루 탐험대 · 레벨 체크', '')}
  <div class="diag-hero lv-intro card">
    <div class="lv-intro-head">
      <img class="lv-intro-img" src="assets/lulu_duo.webp" alt="탐험 모자를 쓴 토끼 루루와 아기 사자 친구" width="256" height="186">
      <div class="lv-intro-t">
        <span class="lv-kick">전문가 기준 · 가정 성장 참고용</span>
        <h1>아이에게 딱 맞는<br>놀이를 찾아볼까?</h1>
        <p>부모님이 먼저 체크하고, 아이와 5분 확인 놀이를 해요.<br>틀려도 괜찮아요. 정답을 매기는 시험이 아니에요!</p>
      </div>
    </div>
    <div class="lv-steps">
      <div class="lv-step-i"><span class="lv-step-n">1</span><div><b>부모님 체크리스트</b><span>영역마다 5~6문항 · 예 / 가끔 / 아직</span></div></div>
      <div class="lv-step-i"><span class="lv-step-n">2</span><div><b>아이와 5분 확인 미니 문제</b><span>체크 결과에 맞는 문제를 바로 풀어 봐요</span></div></div>
      <div class="lv-step-i"><span class="lv-step-n">3</span><div><b>단계별 오늘의 15분 놀이 추천</b><span>한글 · 수학 · 영어 · 말하기·어휘 1~4단계</span></div></div>
      <div class="lv-step-i"><span class="lv-step-n">4</span><div><b>사회성 · 상호작용 체크 (영검 기준)</b><span>K-DST 사회성 영역 · 기질과 상담 권장 신호 구분</span></div></div>
    </div>
    <div class="lv-notice">${LEVEL_NOTICE}</div>
    <div class="lv-basis-mini">
      <b>전문가 근거</b>
      <span>한글 · ${LEVEL_CHECK.areas[0].basis}</span>
      <span>수학 · ${LEVEL_CHECK.areas[1].basis}</span>
      <span>영어 · ${LEVEL_CHECK.areas[2].basis}</span>
      <span>말하기 · ${LEVEL_CHECK.areas[3].basis}</span>
      <span>사회성 · ${SOCIAL_CHECK.basis} · 의료 진단 대체 아님</span>
    </div>
    <button class="btn primary big d-start" data-act="lv-begin">${ic('play')} 레벨 체크 시작하기</button>
    ${diag.retake ? '' : `<button class="btn ghost d-skip" data-act="diag-skip">나중에 할게요</button>`}
  </div>`;
}
function lvParentHTML() {
  const area = LEVEL_CHECK.areas[diag.areaIdx];
  const ans = diag.answers[area.id] || (diag.answers[area.id] = area.parent.map(() => null));
  const doneN = ans.filter(v => v !== null && v !== undefined).length;
  return `${diagTop(`레벨 체크 · ${diag.areaIdx + 1} / ${LV4_TOTAL_STEPS}`, `${doneN} / ${area.parent.length}`, 'lv-quit')}
  <div class="ls-prog" aria-hidden="true"><i style="width:${diagProgress()}%"></i></div>
  <div class="lv-head-card s-${area.id}">
    <span class="lv-emoji">${area.emoji}</span>
    <div class="lv-head-t"><span class="badge b-${area.id}">${area.full}</span><h1>부모님 체크</h1><p>최근 2주 아이 모습에 가장 가까운 것을 골라 주세요.</p></div>
  </div>
  <div class="lv-plist card">
    ${area.parent.map((q, i) => `<div class="lv-pitem ${ans[i] !== null && ans[i] !== undefined ? 'done' : ''}">
      <span class="lv-pno">${i + 1}</span>
      <p>${q}</p>
      <div class="lv-popt" role="group" aria-label="${esc(q)}">
        ${LV4_PARENT_OPTS.map(o => `<button class="lv-po ${ans[i] === o.v ? 'on' : ''}" data-act="lv-parent" data-i="${i}" data-v="${o.v}" aria-pressed="${ans[i] === o.v}">${o.l}</button>`).join('')}
      </div>
    </div>`).join('')}
  </div>
  <div class="lv-basis card"><b>이 영역의 전문가 근거</b><span>${area.basis}</span></div>
  <div class="lv-actions">
    <button class="btn ghost" data-act="lv-prev">${diag.areaIdx ? '이전 영역' : '처음으로'}</button>
    <button class="btn primary big" data-act="lv-to-probe" ${doneN === area.parent.length ? '' : 'disabled'}>아이와 5분 확인 놀이 ${ic('arrow', 'sm')}</button>
  </div>`;
}
function lvProbeHTML() {
  const q = diagCur(); const p = diag.probe; const area = lv4Area(p.areaId); const st = p.answered;
  const talk = q.type === 'talk';
  const cols = q.opts.length === 3 ? 3 : 2;
  const opts = q.opts.map((o, i) => {
    let cls = '';
    if (st) { if (i === st.i) cls = st.ok ? 'correct' : 'wrong'; else cls = 'dim'; }
    return `<button class="opt ${cls}" data-act="lv-probe-opt" data-i="${i}" ${st ? 'disabled' : ''}>${o}</button>`;
  }).join('');
  const fb = st ? `<div class="fb ${st.ok ? 'ok' : 'no'}" role="status">${ic(st.ok ? 'check' : 'refresh', 'sm')}<span>${st.ok ? `<b>${talk ? '좋아요!' : (q.ok || '좋아!')}</b>${talk ? ' 아이의 모습을 잘 살폈어요.' : ''}` : `<b>${talk ? '괜찮아요.' : (q.no || '괜찮아!')}</b>${talk ? ' 지금 모습 그대로가 참고가 돼요.' : ''}`}</span></div>` : '';
  return `${diagTop(`아이와 확인 놀이 · ${diag.areaIdx + 1} / ${LV4_TOTAL_STEPS}`, `${(p.count || 0) + 1}번째`, 'lv-quit')}
  <div class="ls-prog" aria-hidden="true"><i style="width:${diagProgress()}%"></i></div>
  <div class="lv-probe-head">
    <span class="badge b-${area.id}">${area.full}</span>
    <span class="lv-probe-kid">${ic(diag.child === 'a' ? 'star' : 'moon', 'sm')} ${LEARNERS[diag.child]}와 함께</span>
    ${talk ? '' : `<button class="listen-btn" data-act="replay">${ic('speaker', 'sm')} 다시 듣기</button>`}
  </div>
  <div class="qcard card s-${area.id} a5 lv-probe ${talk ? 'talk' : ''}">
    <div class="q-top"><span class="q-kind">${talk ? '부모님이 지켜보고 골라요 · 관찰 미니 체크' : '아이와 같이 하는 확인 놀이'}</span></div>
    <h2 class="q-text">${q.p}</h2>
    ${q.sentence ? `<div class="lv-sentence">${q.sentence}</div>` : ''}
    ${q.vis ? `<div class="q-vis">${q.vis}</div>` : ''}
    ${q.guide ? `<p class="lv-guide">${q.guide}</p>` : ''}
    <div class="opts cols-${cols}">${opts}</div>
    <div class="fb-wrap">${fb}</div>
  </div>`;
}
function lvAreaDoneHTML() {
  const area = LEVEL_CHECK.areas[diag.areaIdx]; const res = diag.results[area.id];
  const stage = area.stages[res.stage - 1];
  const next = LEVEL_CHECK.areas[diag.areaIdx + 1];
  return `${diagTop(`레벨 체크 · ${diag.areaIdx + 1} / ${LV4_TOTAL_STEPS}`, '', 'lv-quit')}
  <div class="ls-prog" aria-hidden="true"><i style="width:${diagProgress()}%"></i></div>
  <div class="lv-done card s-${area.id}">
    <span class="lv-emoji">${area.emoji}</span>
    <span class="lv-done-kick">${area.full} · 부모 체크와 확인 놀이를 함께 본 결과</span>
    <div class="lv-done-stage"><b>${res.stage}단계</b><span>${stage.name}</span></div>
    <p class="lv-done-desc">${stage.desc}</p>
    <div class="lv-play-box"><span>오늘의 15분 놀이 추천</span><b>${stage.play}</b></div>
    <span class="lv-basis-line">근거 · ${area.basis}</span>
  </div>
  <div class="lv-actions">
    <button class="btn primary big" data-act="lv-next-area">${next ? `다음 영역 · ${next.name} ${ic('arrow', 'sm')}` : `사회성 · 상호작용 체크 ${ic('arrow', 'sm')}`}</button>
  </div>`;
}
function lvSocialHTML() {
  const sc = SOCIAL_CHECK; const s = diag.social;
  const basicAns = s.basic, extraAns = s.extra;
  const doneN = basicAns.filter(v => v !== null && v !== undefined).length + extraAns.filter(v => v !== null && v !== undefined).length;
  const totalN = sc.basic.length + sc.extra.length;
  return `${diagTop('사회성 · 상호작용 체크 (영검 기준)', `${doneN} / ${totalN}`, 'lv-quit')}
  <div class="ls-prog" aria-hidden="true"><i style="width:${diagProgress()}%"></i></div>
  <div class="lv-head-card s-soc">
    <span class="lv-emoji">${sc.emoji}</span>
    <div class="lv-head-t"><span class="badge b-soc">${sc.full}</span><h1>사회성 · 상호작용 체크</h1><p>질병관리청 K-DST 개정판 54~71개월 사회성 영역을 참고했어요.</p></div>
  </div>
  <div class="lv-notice"><b>먼저 읽어 주세요.</b> ${sc.notice} <em>(출처: 질병관리청 한국 영유아 발달선별검사 K-DST 개정판 54~71개월 기준 · 의료 진단 대체 아님)</em></div>
  <div class="lv-plist card">
    <div class="lv-sec-t"><b>${sc.basicTitle}</b><span>${sc.basicSub}</span></div>
    ${sc.basic.map((q, i) => `<div class="lv-pitem lv-pitem-3 ${basicAns[i] !== null && basicAns[i] !== undefined ? 'done' : ''}">
      <span class="lv-pno">${i + 1}</span><p>${q}</p>
      <div class="lv-popt" role="group" aria-label="${esc(q)}">${sc.basicOpts.map((l, v) => `<button class="lv-po ${basicAns[i] === v ? 'on' : ''}" data-act="lv-social" data-kind="basic" data-i="${i}" data-v="${v}" aria-pressed="${basicAns[i] === v}">${l}</button>`).join('')}</div>
    </div>`).join('')}
  </div>
  <div class="lv-plist card">
    <div class="lv-sec-t"><b>${sc.extraTitle}</b><span>${sc.extraSub}</span></div>
    ${sc.extra.map((x, i) => `<div class="lv-pitem lv-pitem-3 ${extraAns[i] !== null && extraAns[i] !== undefined ? 'done' : ''}">
      <span class="lv-pno">${i + 1}</span><p>${x.q}${x.note ? `<em class="lv-pnote">${x.note}</em>` : ''}</p>
      <div class="lv-popt" role="group" aria-label="${esc(x.q)}">${sc.extraOpts.map((l, v) => `<button class="lv-po ${extraAns[i] === v ? 'on' : ''}" data-act="lv-social" data-kind="extra" data-i="${i}" data-v="${v}" aria-pressed="${extraAns[i] === v}">${l}</button>`).join('')}</div>
    </div>`).join('')}
  </div>
  <div class="lv-basis card"><b>이 체크의 근거</b><span>${sc.basis} · 의료 진단 대체 아님</span></div>
  <div class="lv-actions">
    <button class="btn ghost" data-act="lv-prev">이전 영역</button>
    <button class="btn primary big" data-act="lv-to-result" ${doneN === totalN ? '' : 'disabled'}>레벨 체크 결과 보기 ${ic('arrow', 'sm')}</button>
  </div>`;
}
function lv4AreaCardHTML(area, rec) {
  const res = rec || {};
  const st = area.stages[(res.stage || 2) - 1];
  const goBtn = (g, cls) => g ? `<button class="btn sm ${cls || ''}" data-act="lv-go" data-kind="${g.kind}" data-subj="${g.subj || ''}" data-play="${g.play || ''}">${g.label}</button>` : '';
  return `<article class="lv-res card s-${area.id}">
    <div class="lvr-head">
      <span class="lv-emoji sm" aria-hidden="true">${area.emoji}</span>
      <div class="lvr-ht"><span class="badge b-${area.id}">${area.full}</span><b class="lvr-stage">${res.stage || '-'}단계 · ${st.name}</b></div>
    </div>
    <p class="lvr-desc">${st.desc}</p>
    <div class="lvr-play"><span>오늘의 15분 놀이</span><b>${st.play}</b></div>
    <div class="lvr-btns">${goBtn(st.go, 'primary')}${goBtn(st.go2)}</div>
    <span class="lvr-basis">근거 · ${area.basis}</span>
  </article>`;
}
function lvSocialCardHTML(social) {
  const sc = SOCIAL_CHECK; const sv = socialVerdict(social);
  const tips = sc.tips.map(t => `<li><b>${t.t}</b><span>${t.d}</span>${t.act ? `<button class="btn sm" data-act="lv-go" data-kind="${t.act.kind}" data-subj="" data-play="${t.act.play || ''}">${t.act.label}</button>` : ''}</li>`).join('');
  return `<article class="lv-res lvs card s-soc">
    <div class="lvr-head"><span class="lv-emoji sm" aria-hidden="true">${sc.emoji}</span><div class="lvr-ht"><span class="badge b-soc">사회성 · 상호작용</span><b class="lvr-stage">영검(K-DST) 기준 체크</b></div></div>
    <p class="lvs-notice">${sc.notice}</p>
    <div class="lvs-grid">
      <div class="lvs-stat"><span>기본 체크 5항목</span><b>잘 해요 ${sv.good} · 가끔 ${sv.someB} · 아직 어려워요 ${sv.hard}</b></div>
      <div class="lvs-stat"><span>K-DST 추가 확인 신호 6항목</span><b>자주 그래요 ${sv.freq}개 · 가끔 ${sv.someX}개</b></div>
    </div>
    ${sv.consult
      ? `<div class="lvs-consult"><b>${sc.consultTitle}</b><p>${sc.consultText}</p></div>`
      : `<div class="lvs-ok"><b>${sc.okTitle}</b><p>${sc.okText}</p></div>`}
    <div class="lvs-tips"><span class="lvs-tips-t">${sc.tipsTitle}</span><ul>${tips}</ul></div>
    <span class="lvr-basis">근거 · ${sc.basis} · 의료 진단 대체 아님</span>
  </article>`;
}
function lvResultHTML() {
  const rec = diag.saved;
  const child = diag.child;
  const dateTxt = rec && rec.date ? rec.date.replace(/-/g, '. ') : fmtDot(new Date());
  return `${diagTop('루루 탐험대 · 레벨 체크 리포트', '', rec ? 'diag-close' : 'diag-finish')}
  <div class="lv-rep-head card">
    <img class="lv-rep-img" src="assets/lulu_duo.webp" alt="루루와 아기 사자 친구" width="256" height="186">
    <div>
      <span class="lv-kick">${LEARNERS[child]} · ${dateTxt}</span>
      <h1>${rec ? '레벨 체크 리포트' : '레벨 체크를 마쳤어요!'}</h1>
      <p>${rec ? '저장된 리포트예요. 언제든 다시 보고 인쇄할 수 있어요.' : '단계별 오늘의 15분 놀이를 추천해 드려요. 마음에 안 들면 학부모 탭에서 언제든 바꿀 수 있어요.'}</p>
    </div>
  </div>
  <div class="lv-notice">${LEVEL_NOTICE}</div>
  <div class="lv-res-grid">${LEVEL_CHECK.areas.map(a => lv4AreaCardHTML(a, diag.results[a.id])).join('')}</div>
  ${lvSocialCardHTML(diag.social)}
  <div class="lv-actions lv-result-actions">
    <button class="btn" data-act="lv-print">${ic('print', 'sm')} 리포트 인쇄 · PDF 저장</button>
    ${rec ? `<button class="btn primary big" data-act="diag-close">닫기</button>` : `<button class="btn ghost" data-act="diag-retry">다시 해 볼래</button><button class="btn primary big" data-act="diag-finish">${ic('check', 'sm')} 저장하고 시작하기</button>`}
  </div>`;
}
function diagBegin() {
  if (!diag) return; stopSpeak();
  diag.stage = 'parent'; diag.areaIdx = 0; diag.answers = {}; diag.parentScores = {}; diag.results = {}; diag.probe = null; diag.spoke = null;
  diag.social = { basic: [], extra: [] };
  renderDiag();
}
function lvParentPick(i, v) {
  if (!diag || diag.stage !== 'parent') return;
  const area = LEVEL_CHECK.areas[diag.areaIdx];
  const ans = diag.answers[area.id] || (diag.answers[area.id] = area.parent.map(() => null));
  ans[i] = v; renderDiag();
}
function lvBack() {
  if (!diag) return; stopSpeak();
  if (diag.stage === 'social') { diag.areaIdx = LEVEL_CHECK.areas.length - 1; diag.stage = 'areadone'; renderDiag(); return; }
  if (diag.stage === 'parent') {
    if (diag.areaIdx > 0) { diag.areaIdx -= 1; diag.probe = null; renderDiag(); return; }
    diag.stage = 'intro'; renderDiag();
  }
}
function lvToProbe() {
  if (!diag || diag.stage !== 'parent') return;
  const area = LEVEL_CHECK.areas[diag.areaIdx];
  const ans = diag.answers[area.id] || [];
  if (ans.length < area.parent.length || ans.some(v => v === null || v === undefined)) return;
  const sum = ans.reduce((a, b) => a + (Number(b) || 0), 0), max = area.parent.length * 2;
  const s = lv4ParentStage(sum, max);
  diag.parentScores[area.id] = { sum, max, stage: s };
  diag.probe = { areaId: area.id, stage: s, startStage: s, count: 0, log: [], answered: null };
  diag.stage = 'probe'; diag.spoke = null;
  renderDiag();
}
function lvProbePick(i) {
  if (!diag || diag.stage !== 'probe' || !diag.probe || diag.probe.answered) return;
  const q = diagCur(); if (!q) return;
  const ok = Number(i) === q.ans;
  diag.probe.answered = { i: Number(i), ok };
  sfx(ok ? 'ok' : 'no');
  clearTimeout(autoSpeakTimer);
  if (q.type !== 'talk') speakSeq([{ t: ok ? '좋아!' : '괜찮아!', lang: 'ko-KR' }]);
  renderDiag();
  clearTimeout(diagTimer);
  diagTimer = setTimeout(lvProbeNext, q.type === 'talk' ? 700 : 1150);
}
function lvProbeNext() {
  if (!diag || diag.stage !== 'probe' || !diag.probe) return;
  const p = diag.probe; const st = p.answered; if (!st) return;
  p.log.push({ stage: p.stage, ok: st.ok });
  const first = p.log.length === 1;
  p.answered = null; p.count = (p.count || 0) + 1;
  if (first) {
    if (st.ok && p.stage < 4) { p.stage += 1; renderDiag(); return; }
    if (!st.ok && p.stage > 1) { p.stage -= 1; renderDiag(); return; }
  }
  const firstOk = p.log[0].ok;
  const secondOk = p.log.length > 1 ? p.log[1].ok : false;
  let final;
  if (firstOk) final = (p.log.length > 1 && secondOk) ? Math.min(4, p.startStage + 1) : p.startStage;
  else final = Math.max(1, p.startStage - 1);
  const area = lv4Area(p.areaId);
  const ps = diag.parentScores[p.areaId] || { sum: 0, max: area.parent.length * 2, stage: p.startStage };
  diag.results[p.areaId] = { stage: final, startStage: p.startStage, parentSum: ps.sum, parentMax: ps.max, parentStage: ps.stage, probes: p.log.slice() };
  diag.probe = null; diag.stage = 'areadone';
  renderDiag();
}
function lvNextArea() {
  if (!diag || diag.stage !== 'areadone') return;
  diag.areaIdx += 1;
  if (diag.areaIdx < LEVEL_CHECK.areas.length) { diag.stage = 'parent'; diag.probe = null; }
  else diag.stage = 'social';
  diag.spoke = null;
  renderDiag();
}
function lvSocialPick(kind, i, v) {
  if (!diag || diag.stage !== 'social') return;
  if (kind === 'basic') diag.social.basic[i] = v; else diag.social.extra[i] = v;
  renderDiag();
}
function lvToResult() {
  if (!diag || diag.stage !== 'social') return;
  const sv = socialVerdict(diag.social); if (!sv.filled) return;
  diag.stage = 'result'; diag.spoke = null; renderDiag();
}
function lv4Save() {
  if (!diag) return null;
  const c = diag.child;
  const r = diag.results;
  const map = (id) => LV4_TO_LV[(r[id] && r[id].stage) || 2] || 2;
  applyDiagLevels(c, { k: map('k'), m: map('m'), e: map('e') });
  const sv = socialVerdict(diag.social);
  const rec = { date: todayKey(), at: Date.now(), areas: JSON.parse(JSON.stringify(r)), social: { basic: (diag.social.basic || []).slice(), extra: (diag.social.extra || []).slice(), freq: sv.freq, hard: sv.hard, consult: sv.consult } };
  LS.set(K4.lv4(c), rec);
  diag.saved = rec;
  learner = c; saveLearner(); state.wsAge = null;
  return rec;
}
function diagFinish() {
  if (!diag) return;
  lv4Save();
  state.tab = 'home';
  hideDiag();
  render();
  toast(`${LEARNERS[learner]}의 맞춤 놀이를 준비했어요`);
}
function lvGo(kind, subj, pk) {
  if (!diag) return;
  lv4Save();
  hideDiag(); state.tab = 'home'; render();
  if (kind === 'lesson') { startLesson(subj); return; }
  if (kind === 'story') { const age = subjAgeOf(learner, subj || 'r'); const st = STORIES[age][0]; if (st) startStory(age, st.id); return; }
  if (kind === 'play') { openPlay(pk || 'creator'); return; }
  if (kind === 'concepts') { state.conceptFilter = subj || 'all'; setTab('concepts'); return; }
}
function lvPrintHTML(child, rec) {
  const areas = rec.areas || {}; const soc = rec.social || {};
  const sv = socialVerdict(soc);
  const rows = LEVEL_CHECK.areas.map(a => {
    const res = areas[a.id] || {}; const st = a.stages[(res.stage || 2) - 1];
    return `<tr><th>${a.full}</th><td><b>${res.stage || '-'}단계</b><br>${st.name}</td><td>${st.desc}<br><em>오늘의 15분 놀이: ${st.play}</em></td></tr>`;
  }).join('');
  const basicRows = SOCIAL_CHECK.basic.map((q, i) => `<li>${q} — <b>${SOCIAL_CHECK.basicOpts[(soc.basic && soc.basic[i] != null) ? soc.basic[i] : 0] || '-'}</b></li>`).join('');
  const extraRows = SOCIAL_CHECK.extra.map((x, i) => `<li>${x.q}${x.note ? ` (${x.note})` : ''} — <b>${SOCIAL_CHECK.extraOpts[(soc.extra && soc.extra[i] != null) ? soc.extra[i] : 0] || '-'}</b></li>`).join('');
  return `<div class="lp-inner">
    <div class="lp-head">
      <div class="lp-brand"><span class="lp-logo">15</span><div><b>오늘의 15분 홈스쿨 · 레벨 체크 리포트</b><span>루루 탐험대 · 가정 성장 참고용</span></div></div>
      <table class="lp-meta"><tr><th>아이</th><td>${LEARNERS[child]}</td><th>날짜</th><td>${(rec.date || todayKey()).replace(/-/g, '. ')}</td></tr></table>
    </div>
    <p class="lp-notice">${LEVEL_NOTICE} · 의료 진단·서열화 아님</p>
    <h2>1. 영역별 단계 (1~4단계)</h2>
    <table class="lp-table"><thead><tr><th>영역</th><th>결과</th><th>뜻 · 오늘의 15분 놀이</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="lp-basis">근거: 한글 · ${LEVEL_CHECK.areas[0].basis} / 수학 · ${LEVEL_CHECK.areas[1].basis} / 영어 · ${LEVEL_CHECK.areas[2].basis} / 말하기·어휘 · ${LEVEL_CHECK.areas[3].basis}</p>
    <h2>2. 사회성 · 상호작용 체크 (영검 K-DST 기준)</h2>
    <p class="lp-soc-notice">${SOCIAL_CHECK.notice} <em>(출처: ${SOCIAL_CHECK.basis} · 의료 진단 대체 아님)</em></p>
    <h3>${SOCIAL_CHECK.basicTitle}</h3><ul class="lp-list">${basicRows}</ul>
    <h3>${SOCIAL_CHECK.extraTitle}</h3><ul class="lp-list">${extraRows}</ul>
    <div class="lp-verdict ${sv.consult ? 'consult' : 'ok'}"><b>${sv.consult ? SOCIAL_CHECK.consultTitle : SOCIAL_CHECK.okTitle}</b><p>${sv.consult ? SOCIAL_CHECK.consultText : SOCIAL_CHECK.okText}</p></div>
    <h3>${SOCIAL_CHECK.tipsTitle}</h3><ul class="lp-list">${SOCIAL_CHECK.tips.map(t => `<li><b>${t.t}</b> — ${t.d}</li>`).join('')}</ul>
    <p class="lp-foot">오늘의 15분 홈스쿨 · 루루 탐험대 · 이 리포트는 진단이 아닌 가정 기록용 참고 자료예요.</p>
  </div>`;
}
function printLvReport(child) {
  const c = child || (diag ? diag.child : learner);
  const rec = getLv4(c); if (!rec) { toast('먼저 레벨 체크를 해 주세요'); return; }
  const el = document.getElementById('lvPrint'); if (!el) return;
  el.innerHTML = lvPrintHTML(c, rec);
  document.body.classList.add('print-lv');
  setTimeout(() => {
    try { window.print(); } catch (e) { /* ignore */ }
    setTimeout(() => document.body.classList.remove('print-lv'), 800);
  }, 80);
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
  view.innerHTML = html + (state.tab === 'worksheet' ? '' : appFootHTML());
  if (state.tab === 'worksheet') requestAnimationFrame(fitSheet);
}
const REQUEST_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfN12cm9NZIBbX_GUdQkoscOZNoKCTSST4Qc6pdXvkYqvIqjw/viewform';
function appFootHTML() {
  return `<footer class="app-foot no-print" aria-label="만들어 주세요 요청">
    <span class="foot-lulu" aria-hidden="true"><img src="assets/lulu_duo.webp" alt="" width="256" height="186" loading="lazy"></span>
    <div class="foot-t"><b>루루 탐험대가 다음에 만들 놀이를 알려 주세요!</b><span>하고 싶은 놀이나 궁금한 점을 짧게 남겨 주시면 만들어 볼게요.</span></div>
    <a class="req-btn" href="${REQUEST_URL}" target="_blank" rel="noopener noreferrer">💬 이런 거 만들어 주세요!</a>
  </footer>`;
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
    Object.keys(localStorage).filter(k => k.startsWith('wh_') && k !== K.settings && k !== K.age && k !== K.learner && !k.startsWith('wh_mybooks_') && !k.startsWith('wh_album_') && !k.startsWith('wh_diary_')).forEach(k => LS.del(k));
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
window.__winkBoot = function () { render(); const done = diagDone(learner) && lv4Done(learner); if (!done && !diagSkipped(learner)) openDiag(learner, false); };


/* ============================================================
   v3 — 읽어 주는 그림책 리더
   ============================================================ */
let rdToken = 0, rdWatch = null, rdTurn = null;
const RD_RATE = { slow: 0.72, normal: 0.95 };
function stopReaderTimers() { clearTimeout(rdWatch); clearTimeout(rdTurn); rdToken += 1; }
function readerSetLamp(on, txt) {
  const el = document.getElementById('rdLamp'); if (!el) return;
  el.classList.toggle('on', !!on);
  const t = el.querySelector('span'); if (t) t.textContent = txt || (on ? '따라 읽는 중' : '따라 읽기');
}
function readerHighlight(i) {
  const s = session; if (!s) return; s.hl = i;
  const list = document.querySelectorAll('#lesson .rd-sent');
  for (let k = 0; k < list.length; k++) list[k].classList.toggle('on', Number(list[k].dataset.si) === i);
}
function readerStart() {
  const s = session; if (!s || s.stage !== 'story') return;
  stopSpeak(); stopReaderTimers();
  const token = ++rdToken;
  const bk = readerBook(s); const pg = bk.pages[s.page] || bk.pages[0];
  const sents = splitSentences(pg.text);
  const rate = RD_RATE[s.rdSpeed] || 0.95;
  const pageAt = s.page;
  readerSetLamp(true, '따라 읽기');
  let i = -1;
  const advance = () => {
    if (token !== rdToken) return;
    clearTimeout(rdWatch);
    i += 1;
    if (i >= sents.length) { readerSetLamp(false); readerPageDone(token, pageAt); return; }
    readerHighlight(i);
    readerSetLamp(true, sents.length > 1 ? `따라 읽는 중 ${i + 1}/${sents.length}` : '따라 읽는 중');
    const txt = sents[i];
    let done = false;
    const finish = () => { if (done) return; done = true; advance(); };
    const chars = txt.replace(/\s/g, '').length;
    if (!settings.sound) { rdWatch = setTimeout(finish, 900 + chars * 60); return; }
    rdWatch = setTimeout(finish, 3000 + chars * 380 / rate);
    speakSeq([{ t: txt, lang: 'ko-KR', rate }], { onend: finish });
  };
  advance();
}
function readerPageDone(token, pageAt) {
  const s = session; if (!s || s.stage !== 'story' || token !== rdToken) return;
  const bk = readerBook(s);
  if (s.rdAuto && s.page === pageAt && s.page < bk.pages.length - 1) {
    rdTurn = setTimeout(() => {
      if (token !== rdToken || !session || session.stage !== 'story' || session.page !== pageAt || !session.rdAuto) return;
      gotoReaderPage(s.page + 1);
    }, 1100);
  } else if (s.page >= bk.pages.length - 1) {
    sfx('ok');
  }
}
function gotoReaderPage(p) {
  const s = session; if (!s) return;
  const bk = readerBook(s);
  const np = Math.max(0, Math.min(bk.pages.length - 1, p));
  if (np === s.page) return;
  stopReaderTimers(); stopSpeak();
  s.page = np; s.spoke = null;
  renderLesson();
}

/* ============================================================
   v3 — 원어민처럼 듣기 & 따라 하기
   ============================================================ */
function nativeEnglishHTML(age) {
  const list = NATIVE_EN[age] || NATIVE_EN[5];
  const on = !!settings.enHint;
  return `<section class="ne card s-e" aria-label="원어민처럼 듣기와 따라 하기">
    <div class="ne-head">
      <div class="ne-t">
        <p class="ne-kick">🇺🇸 원어민처럼 듣기 & 따라 하기</p>
        <b>듣고, 따라 말해 봐요</b>
        <span>천천히 한 번, 보통으로 한 번! 세 번 따라 말하면 내 것이 돼요.</span>
      </div>
      <button class="switch ${on ? 'on' : ''}" data-act="en-hint" role="switch" aria-checked="${on}"><i></i><span>한글 발음 힌트</span></button>
    </div>
    <div class="ne-grid">
      ${list.map((w, i) => `<article class="ne-word">
        <span class="ne-emoji" aria-hidden="true">${w.e}</span>
        <b class="ne-en">${esc(w.en)}</b>
        <span class="ne-ko">${esc(w.ko)}</span>
        <span class="ne-hint" ${on ? '' : 'hidden'}>[${esc(w.hint)}]</span>
        <div class="ne-btns">
          <button class="btn sm" data-act="en-say" data-age="${age}" data-i="${i}" data-rate="0.65">${ic('speaker', 'sm')} 천천히 0.65x</button>
          <button class="btn sm" data-act="en-say" data-age="${age}" data-i="${i}" data-rate="0.95">${ic('speaker', 'sm')} 보통 0.95x</button>
        </div>
      </article>`).join('')}
    </div>
    <div class="ne-links">
      <a class="ext-link" href="https://eunhee-log.github.io/english-books/" target="_blank" rel="noopener">${ic('book', 'sm')}<span><b>우리집 영어책 서랍</b><em>ORT 1~9단계 · 노부영 65권을 한 곳에서</em></span>${ic('ext', 'sm')}</a>
      <div class="ne-ai"><b>${ic('speaker', 'sm')} AI 1:1 영어 스피킹</b><span>낱말을 따라 말한 뒤 영어책 서랍의 원어민 영상을 보고, 아이와 1:1로 영어 문장을 주고받아 보세요. 틀려도 그대로 흉내 내게 두면 좋아요.</span></div>
    </div>
  </section>`;
}

/* 원어민 영상 모달 (개념·영상 탭의 미술·뮤지컬·책 읽기) */
function openClip(cat, vid) {
  const c = NATIVE_VIDEOS[cat]; if (!c) return;
  const v = c.items.find(x => x.id === vid); if (!v) return;
  const m = document.getElementById('videoModal');
  const tag = `<span class="badge b-e">${c.icon} ${c.label}</span>`;
  m.innerHTML = `<div class="vm-card" role="dialog" aria-label="${esc(v.title)}">
    <div class="vm-head">
      <div>${tag}<b>${esc(v.title)}</b><span>${esc(v.ch)} · ${esc(v.len)}</span></div>
      <button class="icon-btn" data-act="video-close" aria-label="영상 닫기">${ic('x')}</button>
    </div>
    <div class="video-frame"><iframe id="vmFrame" src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1&playsinline=1" title="${esc(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>
    <div class="vm-foot"><span>${esc(v.note)}</span><span class="vm-actions"><a class="btn sm" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">유튜브에서 열기 ${ic('ext', 'sm')}</a></span></div>
  </div>`;
  m.classList.add('open');
  document.body.classList.add('modal-open');
}

/* ============================================================
   v3 — 창의력 보관소 (내 책장 · 그림 앨범 · 그림 일기)
   ============================================================ */
const K3 = { mybooks: (c) => `wh_mybooks_${c}`, album: (c) => `wh_album_${c}`, diary: (c) => `wh_diary_${c}` };
const LIMIT = { mybooks: 20, album: 20, diary: 20 };
function rawSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function getList(key) { const v = LS.get(key, []); return Array.isArray(v) ? v : []; }
function getMyBooks(child) { return getList(K3.mybooks(child || learner)); }
function getAlbum(child) { return getList(K3.album(child || learner)); }
function getDiary(child) { return getList(K3.diary(child || learner)); }
function newId(p) { return `${p}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`; }

function pushListSafe(key, item, max, stripImgs) {
  let list = getList(key);
  const idx = list.findIndex(b => b.id === item.id);
  if (idx >= 0) list[idx] = item; else list.unshift(item);
  let trimmed = false;
  while (list.length > max) { list.pop(); trimmed = true; }
  let ok = rawSet(key, list);
  if (!ok) {
    while (!ok && list.length > 1) { list.pop(); trimmed = true; ok = rawSet(key, list); }
  }
  if (!ok && stripImgs) {
    list = list.map((b, i) => stripImgs(b, i));
    ok = rawSet(key, list);
  }
  return { ok, trimmed, list };
}
function stripBookImgs(b, i) {
  if (i === 0) return b;
  return Object.assign({}, b, { pages: (b.pages || []).map(p => Object.assign({}, p, { img: '' })) });
}
function stripAlbumImgs(b, i) {
  if (i === 0) return b;
  return Object.assign({}, b, { img: '', stories: b.stories || [] });
}
function saveMyBook(child, book) {
  return pushListSafe(K3.mybooks(child || learner), book, LIMIT.mybooks, stripBookImgs);
}
function saveAlbumItem(child, item) {
  return pushListSafe(K3.album(child || learner), item, LIMIT.album, (b, i) => i === 0 ? b : stripAlbumImgs(b, i));
}
function saveDiaryItem(child, item) {
  return pushListSafe(K3.diary(child || learner), item, LIMIT.diary, (b, i) => i === 0 ? b : Object.assign({}, b, { img: i === 0 ? b.img : '' }));
}

/* ============================================================
   v3 — 생각 놀이 오버레이 상태
   ============================================================ */
let play = null;
const drawTool = { color: '#1D4ED8', size: 6, tool: 'pen' };
const PAD_COLORS = [
  { v: '#111827', n: '검정' }, { v: '#1D4ED8', n: '파랑' }, { v: '#DC2626', n: '빨강' },
  { v: '#F59E0B', n: '주황' }, { v: '#16A34A', n: '초록' }, { v: '#7C3AED', n: '보라' },
];
const padReg = {};
const padUndo = {};

/* ---------- 스도쿠 ---------- */
function sudokuSolved() {
  const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
  const perm = shuffle([0, 1, 2, 3]);
  let g = base.map(r => r.map(v => perm[v]));
  if (Math.random() < 0.5) { const t = g[0]; g[0] = g[1]; g[1] = t; }
  if (Math.random() < 0.5) { const t = g[2]; g[2] = g[3]; g[3] = t; }
  if (Math.random() < 0.5) { const t = g[0]; g[0] = g[2]; g[2] = t; const u = g[1]; g[1] = g[3]; g[3] = u; }
  for (const [a, b] of [[0, 1], [2, 3]]) if (Math.random() < 0.5) g = g.map(r => { const x = r.slice(); const t = x[a]; x[a] = x[b]; x[b] = t; return x; });
  if (Math.random() < 0.5) g = g.map(r => { const x = r.slice(); const t = x[0]; x[0] = x[2]; x[2] = t; const u = x[1]; x[1] = x[3]; x[3] = u; return x; });
  return g;
}
function sudGridCount(g) {
  let best = null, bestC = null;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (g[r][c] < 0) {
    const used = new Set();
    for (let i = 0; i < 4; i++) { used.add(g[r][i]); used.add(g[i][c]); }
    const br = (r >> 1) << 1, bc = (c >> 1) << 1;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) used.add(g[br + i][bc + j]);
    const cand = [0, 1, 2, 3].filter(v => !used.has(v));
    if (cand.length === 0) return 0;
    if (!best || cand.length < bestC.length) { best = [r, c]; bestC = cand; }
  }
  if (!best) return 1;
  let n = 0;
  for (const v of bestC) {
    g[best[0]][best[1]] = v;
    n += sudGridCount(g);
    g[best[0]][best[1]] = -1;
    if (n > 1) break;
  }
  return n;
}
function makeSudoku(blanks) {
  let last = null;
  for (let tries = 0; tries < 40; tries++) {
    const sol = sudokuSolved();
    const g = sol.map(r => r.slice());
    const given = Array.from({ length: 4 }, () => Array(4).fill(true));
    const order = shuffle(Array.from({ length: 16 }, (_, i) => i));
    let removed = 0;
    for (const idx of order) {
      if (removed >= blanks) break;
      const r = Math.floor(idx / 4), c = idx % 4;
      const old = g[r][c]; g[r][c] = -1;
      if (sudGridCount(g.map(row => row.slice())) !== 1) { g[r][c] = old; continue; }
      given[r][c] = false; removed += 1;
    }
    last = { sol, givens: g, given, blanks: removed };
    if (removed >= blanks) return last;
  }
  return last || { sol: sudokuSolved(), givens: sudokuSolved(), given: Array.from({ length: 4 }, () => Array(4).fill(true)), blanks: 0 };
}
function initSudoku(age) {
  const blanks = age >= 7 ? 8 : (age === 6 ? 6 : 4);
  const symType = age >= 7 ? 'num' : 'pic';
  const p = makeSudoku(blanks);
  play = {
    kind: 'sudoku', age, symType, sym: SUDOKU_SYMBOLS[symType],
    sol: p.sol, givens: p.givens, given: p.given,
    grid: p.givens.map(r => r.slice()), sel: null, symSel: 0, hints: 0, done: false, msg: '', msgKind: '', blanks: p.blanks,
  };
}
function sudokuDup(p, r, c, v) {
  for (let i = 0; i < 4; i++) {
    if (i !== c && p.grid[r][i] === v) return { where: '가로줄' };
    if (i !== r && p.grid[i][c] === v) return { where: '세로줄' };
  }
  const br = (r >> 1) << 1, bc = (c >> 1) << 1;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    if (br + i !== r || bc + j !== c) { if (p.grid[br + i][bc + j] === v) return { where: '같은 칸' }; }
  }
  return null;
}
function sudokuFilled(p) { return p.grid.every(row => row.every(v => v >= 0)); }
function sudokuPlace(p, r, c) {
  if (p.done) return;
  if (r < 0 || r > 3 || c < 0 || c > 3) return;
  if (p.given[r][c]) { p.sel = [r, c]; p.msg = '이 칸은 처음부터 있던 그림이에요. 빈칸을 골라 볼까?'; p.msgKind = ''; return; }
  if (p.grid[r][c] >= 0) { p.sel = [r, c]; return; }
  p.sel = [r, c];
  const v = p.symSel;
  const dup = sudokuDup(p, r, c, v);
  if (dup) {
    p.msg = `${dup.where}에 ${p.sym[v]}가 이미 있어요. 다른 ${p.symType === 'num' ? '숫자' : '그림'}을 눌러 볼까?`;
    p.msgKind = 'no'; sfx('no');
  } else {
    p.grid[r][c] = v; p.msg = ''; p.msgKind = ''; sfx('ok');
    if (sudokuFilled(p)) {
      p.done = true;
      p.msg = '완성! 빈칸을 모두 채웠어요.';
      sfx('ok');
    }
  }
}
function sudokuHint(p) {
  if (p.done) return;
  let target = null;
  if (p.sel && !p.given[p.sel[0]][p.sel[1]] && p.grid[p.sel[0]][p.sel[1]] < 0) target = p.sel;
  else {
    for (let r = 0; r < 4 && !target; r++) for (let c = 0; c < 4 && !target; c++) if (p.grid[r][c] < 0) target = [r, c];
  }
  if (!target) return;
  p.grid[target[0]][target[1]] = p.sol[target[0]][target[1]];
  p.hints += 1; p.sel = target; p.msg = '힌트! 여기에는 이 그림이 들어가요.'; p.msgKind = '';
  if (sudokuFilled(p)) { p.done = true; p.msg = '완성! 빈칸을 모두 채웠어요.'; }
  sfx('ok');
}

/* ---------- 미니 바둑 ---------- */
function goNewBoard(n) { return Array.from({ length: n }, () => Array(n).fill(0)); }
function goNeighbors(b, r, c) {
  const n = b.length, out = [];
  if (r > 0) out.push([r - 1, c]);
  if (r < n - 1) out.push([r + 1, c]);
  if (c > 0) out.push([r, c - 1]);
  if (c < n - 1) out.push([r, c + 1]);
  return out;
}
function goGroup(b, r, c) {
  const color = b[r][c]; if (!color) return { stones: [], libs: [] };
  const seen = new Set([r + ',' + c]); const st = [[r, c]]; const libs = new Set();
  for (let i = 0; i < st.length; i++) {
    const y = st[i][0], x = st[i][1];
    for (const nb of goNeighbors(b, y, x)) {
      const v = b[nb[0]][nb[1]];
      if (v === 0) libs.add(nb[0] + ',' + nb[1]);
      else if (v === color && !seen.has(nb[0] + ',' + nb[1])) { seen.add(nb[0] + ',' + nb[1]); st.push(nb); }
    }
  }
  return { stones: st, libs: Array.from(libs).map(k => k.split(',').map(Number)) };
}
function goPlay(b, r, c, color) {
  const n = b.length;
  if (r < 0 || r >= n || c < 0 || c >= n) return { ok: false, msg: '바둑판 밖이에요.' };
  if (b[r][c] !== 0) return { ok: false, msg: '이미 돌이 있는 칸이에요.' };
  const nb = b.map(row => row.slice()); nb[r][c] = color;
  const opp = 3 - color; let captured = 0;
  for (const [ny, nx] of goNeighbors(nb, r, c)) {
    if (nb[ny][nx] === opp) {
      const g = goGroup(nb, ny, nx);
      if (!g.libs.length) { g.stones.forEach(([y, x]) => { nb[y][x] = 0; }); captured += g.stones.length; }
    }
  }
  const mine = goGroup(nb, r, c);
  if (!mine.libs.length) return { ok: false, msg: '여기 두면 내 돌이 숨 쉴 곳이 없어요. 다른 칸을 눌러 볼까?' };
  return { ok: true, board: nb, captured };
}
function goLongestLine(b, r, c) {
  const color = b[r][c]; if (!color) return 0; const n = b.length; let best = 1;
  for (const [dy, dx] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let cnt = 1;
    for (const sgn of [1, -1]) {
      let y = r + dy * sgn, x = c + dx * sgn;
      while (y >= 0 && y < n && x >= 0 && x < n && b[y][x] === color) { cnt += 1; y += dy * sgn; x += dx * sgn; }
    }
    if (cnt > best) best = cnt;
  }
  return best;
}
function goAIMove(b, color, level) {
  const n = b.length, opp = 3 - color;
  const cand = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (b[r][c] !== 0) continue;
    const res = goPlay(b, r, c, color);
    if (!res.ok) continue;
    let score = 1;
    if (res.captured > 0) score += 1000 + res.captured * 20;
    const line = goLongestLine(res.board, r, c);
    if (line >= 4) score += 400 + line * 40;
    // 상대가 여기 두면 잡는지 (막기)
    const oppRes = goPlay(b, r, c, opp);
    if (oppRes.ok && oppRes.captured > 0) score += 600 + oppRes.captured * 20;
    for (const [ny, nx] of goNeighbors(b, r, c)) {
      if (b[ny][nx] === opp) score += 8;
      if (b[ny][nx] === color) score += 5;
    }
    score += (n - Math.abs(r - (n - 1) / 2) - Math.abs(c - (n - 1) / 2)) * 1.5;
    cand.push({ r, c, score });
  }
  if (!cand.length) return null;
  cand.sort((a, b2) => b2.score - a.score);
  const top = cand.filter(x => x.score >= cand[0].score * 0.9).slice(0, level >= 7 ? 2 : 3);
  const pick = top[Math.floor(Math.random() * top.length)];
  return [pick.r, pick.c];
}
function initGo() {
  play = { kind: 'go', mode: 'puzzle', age: curAge(), size: 5, stage: 0, hint: false, msg: '', msgKind: '', done: false, board: goNewBoard(5), last: null, hist: [], turn: 1, cap: { 1: 0, 2: 0 }, aiFor: null, aiTurn: false };
  if (play.age >= 6) { play.mode = 'ai'; play.size = play.age >= 7 ? 7 : 5; }
  goResetBoard();
}
function goLoadPuzzle() {
  const p = GO_PUZZLES[play.stage];
  const b = goNewBoard(5);
  p.white.forEach(([r, c]) => { b[r][c] = 2; });
  p.black.forEach(([r, c]) => { b[r][c] = 1; });
  play.board = b; play.last = null; play.done = false; play.hint = false; play.msg = ''; play.msgKind = '';
}
function goResetBoard() {
  if (play.mode === 'puzzle') { goLoadPuzzle(); return; }
  if (play.mode === 'ai') {
    play.size = play.age >= 7 ? 7 : 5;
    play.board = goNewBoard(play.size); play.turn = 1; play.last = null; play.hist = []; play.cap = { 1: 0, 2: 0 };
    play.done = false; play.msg = '내가 흑이에요. 빈 칸을 눌러 돌을 놓아요.'; play.msgKind = ''; play.aiTurn = false;
    return;
  }
  play.board = goNewBoard(play.size); play.turn = 1; play.last = null; play.hist = []; play.cap = { 1: 0, 2: 0 };
  play.done = false; play.msg = ''; play.msgKind = '';
}
function goPlace(r, c) {
  if (!play || play.kind !== 'go' || play.done || play.aiTurn) return;
  if (play.mode === 'puzzle') {
    const p = GO_PUZZLES[play.stage];
    if (r === p.answer[0] && c === p.answer[1]) {
      const res = goPlay(play.board, r, c, 1);
      if (res.ok) {
        play.board = res.board; play.last = [r, c]; play.done = true;
        play.msg = `잡았다! 흰 돌 ${res.captured}개를 잡았어요.`; play.msgKind = 'ok'; sfx('ok');
      }
    } else {
      play.msg = '여기 말고 다른 칸을 눌러 볼까? 흰 돌이 숨 쉴 수 있는 빈 칸을 막아야 해요.'; play.msgKind = 'no'; sfx('no');
    }
    return;
  }
  const color = play.mode === 'ai' ? 1 : play.turn;
  if (play.mode === 'duo') play.hist.push({ board: play.board.map(x => x.slice()), cap: { 1: play.cap[1], 2: play.cap[2] }, turn: play.turn, last: play.last, msg: play.msg, done: play.done });
  const res = goPlay(play.board, r, c, color);
  if (!res.ok) { play.msg = res.msg; play.msgKind = 'no'; sfx('no'); return; }
  play.board = res.board; play.last = [r, c]; play.cap[color] += res.captured;
  if (res.captured > 0) { play.msg = `${color === 1 ? '흑' : '백'}이(가) 돌 ${res.captured}개를 잡았어요!`; play.msgKind = 'ok'; sfx('ok'); }
  else { play.msg = ''; play.msgKind = ''; sfx('ok'); }
  const line = goLongestLine(play.board, r, c);
  const who = color === 1 ? '흑' : '백';
  if (line >= 5) { play.done = true; play.winner = color; play.msg = `${who}, 5목 완성! ${play.mode === 'duo' ? (color === 1 ? '1번 별님' : '2번 달님') + ' 승리!' : '내가 이겼어요!'}`; play.msgKind = 'ok'; sfx('ok'); return; }
  if (play.cap[color] >= 5) { play.done = true; play.winner = color; play.msg = `${who}, 돌 5개를 잡았어요! ${play.mode === 'duo' ? (color === 1 ? '1번 별님' : '2번 달님') + ' 승리!' : '내가 이겼어요!'}`; play.msgKind = 'ok'; sfx('ok'); return; }
  if (play.mode === 'duo') {
    play.turn = play.turn === 1 ? 2 : 1;
    return;
  }
  // AI 응답
  play.aiTurn = true; play.msg = '로봇이 생각하고 있어요…';
  setTimeout(() => {
    if (!play || play.kind !== 'go' || play.mode !== 'ai' || play.done) { if (play) play.aiTurn = false; return; }
    const mv = goAIMove(play.board, 2, play.age);
    if (mv) {
      const r2 = goPlay(play.board, mv[0], mv[1], 2);
      if (r2.ok) {
        play.board = r2.board; play.last = mv; play.cap[2] += r2.captured;
        if (r2.captured > 0) { play.msg = `로봇이 돌 ${r2.captured}개를 잡았어요. 내 돌을 지켜요!`; play.msgKind = 'no'; }
        else { play.msg = '로봇이 돌을 놓았어요. 내 차례!'; play.msgKind = ''; }
        const l2 = goLongestLine(play.board, mv[0], mv[1]);
        if (l2 >= 5 || play.cap[2] >= 5) { play.done = true; play.winner = 2; play.msg = '로봇이 이겼어요. 다시 한 번 도전해 볼까요?'; play.msgKind = 'no'; sfx('no'); }
      }
    }
    play.aiTurn = false;
    if (play && play.kind === 'go') renderPlay();
  }, 520);
  play.turn = 1;
}
function goUndo() {
  if (!play || play.kind !== 'go') return;
  if (play.mode === 'duo') {
    if (!play.hist.length) { play.msg = '되돌릴 수가 없어요.'; play.msgKind = ''; return; }
    const h = play.hist.pop();
    play.board = h.board; play.cap = h.cap; play.turn = h.turn; play.last = h.last; play.done = h.done; play.msg = '한 수 되돌렸어요.'; play.msgKind = '';
  } else if (play.mode === 'ai') {
    play.msg = 'AI 대결에서는 한 수 무르기를 할 수 없어요. 다시 두기를 눌러 새로 시작해요.'; play.msgKind = '';
  } else {
    play.msg = '퍼즐은 힌트를 눌러 볼까요?'; play.msgKind = '';
  }
}
function goPass() {
  if (!play || play.kind !== 'go' || play.mode !== 'duo' || play.done) return;
  play.hist.push({ board: play.board.map(x => x.slice()), cap: { 1: play.cap[1], 2: play.cap[2] }, turn: play.turn, last: play.last, msg: play.msg, done: play.done });
  play.turn = play.turn === 1 ? 2 : 1;
  play.msg = `${play.turn === 1 ? '1번 별님' : '2번 달님'} 차례로 넘어갔어요.`; play.msgKind = '';
}

/* ---------- 미니 체스 ---------- */
function chessPuzzle(stage, age) {
  const pz = CHESS_PUZZLES[stage];
  return { piece: pz.piece, glyph: pz.glyph, name: pz.name, how: pz.how, tip: pz.tip, start: pz.start, stars: pz.stars.map(s => s.slice()), rocks: age >= 6 ? pz.rocks.map(s => s.slice()) : [] };
}
function chessMoves(pz, pos) {
  const s = 5, out = [], [r, c] = pos;
  const blocked = (y, x) => pz.rocks.some(k => k[0] === y && k[1] === x);
  if (pz.piece === 'rook') {
    for (const [dy, dx] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { let y = r + dy, x = c + dx; while (y >= 0 && y < s && x >= 0 && x < s) { if (blocked(y, x)) break; out.push([y, x]); y += dy; x += dx; } }
  } else if (pz.piece === 'bishop') {
    for (const [dy, dx] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { let y = r + dy, x = c + dx; while (y >= 0 && y < s && x >= 0 && x < s) { if (blocked(y, x)) break; out.push([y, x]); y += dy; x += dx; } }
  } else if (pz.piece === 'knight') {
    for (const [dy, dx] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) { const y = r + dy, x = c + dx; if (y >= 0 && y < s && x >= 0 && x < s && !blocked(y, x)) out.push([y, x]); }
  } else if (pz.piece === 'king') {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dy && !dx) continue; const y = r + dy, x = c + dx; if (y >= 0 && y < s && x >= 0 && x < s && !blocked(y, x)) out.push([y, x]); }
  }
  return out;
}
function initChess() {
  play = { kind: 'chess', age: curAge(), stage: 0, puzzle: null, pos: [0, 0], stars: [], collected: 0, moves: [], done: false, stageDone: false, msg: '', msgKind: '' };
  chessLoad(0);
}
function chessLoad(stage) {
  const pz = chessPuzzle(Math.max(0, Math.min(CHESS_PUZZLES.length - 1, stage)), play.age);
  play.stage = stage; play.puzzle = pz; play.pos = pz.start.slice(); play.stars = pz.stars.map(s => s.slice());
  play.collected = 0; play.done = false; play.stageDone = false; play.msg = `${pz.name}: ${pz.how} 빛나는 칸을 눌러 별을 모아요.`; play.msgKind = '';
  play.moves = chessMoves(pz, play.pos);
}
function chessTap(r, c) {
  if (!play || play.kind !== 'chess' || play.done) return;
  if (play.stageDone) return;
  const ok = play.moves.some(m => m[0] === r && m[1] === c);
  if (!ok) { play.msg = '여기 말고 빛나는 칸을 눌러 볼까?'; play.msgKind = 'no'; sfx('no'); return; }
  play.pos = [r, c];
  const hit = play.stars.findIndex(s => s[0] === r && s[1] === c);
  if (hit >= 0) { play.stars.splice(hit, 1); play.collected += 1; sfx('ok'); }
  play.moves = chessMoves(play.puzzle, play.pos);
  if (!play.stars.length) {
    play.stageDone = true;
    play.msg = play.stage === CHESS_PUZZLES.length - 1 ? '별을 다 모았어요! 4단계 퍼즐을 모두 완성했어요. 🎉' : '별을 다 모았어요! 다음 단계에 도전해 볼까요?';
    play.msgKind = 'ok';
    if (play.stage === CHESS_PUZZLES.length - 1) play.done = true;
  } else { play.msg = '별을 먹었어요! 남은 별 ' + play.stars.length + '개'; play.msgKind = 'ok'; }
}


/* ============================================================
   v3 — 생각 놀이 화면 (스도쿠 · 바둑 · 체스)
   ============================================================ */
let micRec = null, micListening = false;
function stopMic() {
  try { if (micRec) { if (micRec.abort) micRec.abort(); else if (micRec.stop) micRec.stop(); } } catch (e) { /* ignore */ }
  micRec = null; micListening = false;
  updateMicBtns();
}
function updateMicBtns() {
  document.querySelectorAll('.mic-btn').forEach(b => {
    b.classList.toggle('listening', micListening);
    if (!b.dataset.label) b.dataset.label = b.textContent;
    b.textContent = micListening ? '🎤 듣는 중… (눌러서 멈추기)' : b.dataset.label;
  });
}
function setMakerNote(msg) {
  const el = document.getElementById('makerNote'); if (el) el.textContent = msg || '';
}
function playTabs(active) {
  const items = [['sudoku', '🔢 스도쿠'], ['go', '⚫ 바둑'], ['chess', '♞ 체스'], ['creator', '✏️ 이야기']];
  const title = active === 'sudoku' ? '4×4 스도쿠' : active === 'go' ? '미니 바둑' : active === 'chess' ? '미니 체스' : '내가 만드는 이야기';
  return `<header class="play-head">
    <button class="icon-btn" data-act="play-close" aria-label="닫기">${ic('x')}</button>
    <div class="play-title"><span class="badge b-m">생각 놀이</span><b>${title}</b></div>
    <span class="ls-count">${LEARNERS[learner]}</span>
  </header>
  <div class="g-tabs" role="tablist">${items.map(([id, label]) => `<button class="c-tab ${active === id ? 'on' : ''}" data-act="open-play" data-play="${id}" role="tab" aria-selected="${active === id}">${label}</button>`).join('')}</div>`;
}
function playWhyHTML(kind) {
  const w = PLAY_WHY[kind]; if (!w) return '';
  return `<div class="play-why" role="note" aria-label="${w.title}을 넣은 이유">
    <div class="pw-head"><span class="pw-q">왜 넣었나요?</span><span class="pw-tag">${w.tag}</span></div>
    <p class="pw-why">${w.why}</p>
    <span class="pw-src">근거 · ${w.src}</span>
  </div>`;
}
function openPlay(kind) {
  stopSpeak(); stopMic();
  if (kind === 'sudoku') initSudoku(curAge());
  else if (kind === 'go') initGo();
  else if (kind === 'chess') initChess();
  else play = { kind: 'creator', tab: 'create', wizard: null, editing: null, editPage: 0, albumOpen: null, albumAdding: false, albumDraft: '', diaryEdit: null };
  const el = document.getElementById('play');
  el.classList.add('open'); el.scrollTop = 0;
  renderPlay();
}
function closePlay() {
  stopMic(); stopSpeak();
  play = null;
  const el = document.getElementById('play');
  if (el) { el.innerHTML = ''; el.classList.remove('open'); }
  render();
}
function renderPlay() {
  const el = document.getElementById('play'); if (!el || !play) return;
  let html = '';
  if (play.editing && play.kind === 'creator') {
    padReg.book = {
      get: () => { const pg = play && play.editing && play.editing.pages[play.editPage]; return pg ? pg.img : ''; },
      set: (url) => {
        if (!play || !play.editing) return;
        const pg = play.editing.pages[play.editPage]; if (!pg) return;
        pg.img = url;
        const tab = document.querySelector(`#play .mb-ptab[data-v="${play.editPage}"]`);
        if (tab) tab.textContent = `${play.editPage + 1}쪽${url ? ' 🎨' : ''}`;
      },
    };
  }
  if (play.diaryEdit && play.kind === 'creator') {
    padReg.diary = {
      get: () => (play && play.diaryEdit ? play.diaryEdit.img : ''),
      set: (url) => { if (play && play.diaryEdit) play.diaryEdit.img = url; },
    };
  }
  if (play.kind === 'sudoku') html = sudokuHTML();
  else if (play.kind === 'go') html = goHTML();
  else if (play.kind === 'chess') html = chessHTML();
  else html = creatorHTML();
  el.innerHTML = `<div class="play-wrap">${html}</div>`;
  initPads();
  updateMicBtns();
  const note = document.getElementById('playNote');
  if (note && play.note) note.textContent = play.note;
}

/* ---------- 스도쿠 화면 ---------- */
function sudokuHTML() {
  const p = play; const sym = p.sym;
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const v = p.grid[r][c]; const isGiven = p.given[r][c]; const sel = p.sel && p.sel[0] === r && p.sel[1] === c;
    const cls = ['sud-cell', isGiven ? 'given' : (v >= 0 ? 'user' : 'empty'), sel ? 'sel' : '', r === 1 ? 'bb' : '', c === 1 ? 'rb' : ''].join(' ');
    cells.push(`<button class="${cls}" data-act="sud-cell" data-r="${r}" data-c="${c}" aria-label="${r + 1}행 ${c + 1}열 ${v >= 0 ? sym[v] : '빈칸'}">${v >= 0 ? `<span class="sud-sym ${p.symType === 'num' ? 'num' : ''}">${sym[v]}</span>` : ''}</button>`);
  }
  return `${playTabs('sudoku')}${playWhyHTML('sudoku')}
  <section class="sud card">
    <div class="sud-top">
      <div class="sud-t"><b>${p.age}세 · ${p.symType === 'num' ? '숫자 스도쿠' : '그림 스도쿠'} · 빈칸 ${p.blanks}개</b><span>가로줄과 세로줄, 2×2 칸에 같은 ${p.symType === 'num' ? '숫자' : '그림'}이 한 번씩만 들어가요.</span></div>
      <div class="seg" role="group" aria-label="난이도">
        ${[5, 6, 7].map(a => `<button class="seg-btn ${p.age === a ? 'on' : ''}" data-act="sud-new" data-age="${a}" aria-pressed="${p.age === a}">${a}세</button>`).join('')}
      </div>
    </div>
    <div class="sud-grid" role="group" aria-label="스도쿠 판">${cells.join('')}</div>
    <div class="sud-pal">
      <div class="sud-syms" role="group" aria-label="그림 고르기">
        ${sym.map((s, i) => `<button class="sud-symbtn ${p.symSel === i ? 'on' : ''}" data-act="sud-sym" data-i="${i}" aria-pressed="${p.symSel === i}" aria-label="${p.symType === 'num' ? s : s}"><span class="${p.symType === 'num' ? 'num' : ''}">${s}</span></button>`).join('')}
      </div>
      <button class="btn" data-act="sud-hint">💡 힌트</button>
      <button class="btn" data-act="sud-new" data-age="${p.age}">🔄 새 퍼즐</button>
    </div>
    <div class="sud-msg ${p.msgKind}" role="status" aria-live="polite">${esc(p.msg)}</div>
    ${p.done ? `<div class="sud-done"><div class="sud-stamp">${ic('award')}</div><div class="sud-done-t"><b>완성 도장 획득!</b><span>${p.age}세 ${p.symType === 'num' ? '숫자' : '그림'} 스도쿠를 모두 채웠어요${p.hints ? ` (힌트 ${p.hints}번)` : ''}.</span></div><button class="btn primary big" data-act="sud-new" data-age="${p.age}">새 퍼즐 풀기 ${ic('arrow', 'sm')}</button></div>` : ''}
  </section>`;
}

/* ---------- 바둑 화면 ---------- */
function goBoardSVG(p) {
  const n = p.board.length; const gap = n === 5 ? 64 : 52; const pad = 34; const inner = (n - 1) * gap; const W = inner + pad * 2; const off = 8;
  const at = (i) => pad + i * gap;
  let s = `<svg class="go-svg" viewBox="${-off} ${-off} ${W + off * 2} ${W + off * 2}" role="img" aria-label="미니 바둑판">`;
  s += `<rect x="${-off + 4}" y="${-off + 4}" width="${W + off * 2 - 8}" height="${W + off * 2 - 8}" rx="18" fill="#FBF7EE" stroke="#E6D9C2" stroke-width="2"/>`;
  for (let i = 0; i < n; i++) s += `<line x1="${at(0)}" y1="${at(i)}" x2="${at(n - 1)}" y2="${at(i)}" stroke="#CDBDA0" stroke-width="2"/><line x1="${at(i)}" y1="${at(0)}" x2="${at(i)}" y2="${at(n - 1)}" stroke="#CDBDA0" stroke-width="2"/>`;
  const starP = n === 5 ? [[2, 2]] : [[2, 2], [2, 4], [4, 2], [4, 4]];
  starP.forEach(([r, c]) => { s += `<circle cx="${at(c)}" cy="${at(r)}" r="4.5" fill="#B9A57E"/>`; });
  if (p.mode === 'puzzle' && p.hint && !p.done) { const a = GO_PUZZLES[p.stage].answer; s += `<circle cx="${at(a[1])}" cy="${at(a[0])}" r="${gap * 0.42}" fill="none" stroke="#1D4ED8" stroke-width="5" class="go-ring"/>`; }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const v = p.board[r][c]; const x = at(c), y = at(r); const R = gap * 0.38;
    if (v === 1) s += `<circle cx="${x}" cy="${y}" r="${R}" fill="#1F2937"/><circle cx="${(x - R * 0.3).toFixed(1)}" cy="${(y - R * 0.32).toFixed(1)}" r="${(R * 0.24).toFixed(1)}" fill="#FFFFFF" opacity=".2"/>`;
    else if (v === 2) s += `<circle cx="${x}" cy="${y}" r="${R}" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/><circle cx="${(x - R * 0.3).toFixed(1)}" cy="${(y - R * 0.32).toFixed(1)}" r="${(R * 0.2).toFixed(1)}" fill="#E2E8F0"/>`;
  }
  if (p.last && p.board[p.last[0]] && p.board[p.last[0]][p.last[1]]) s += `<circle cx="${at(p.last[1])}" cy="${at(p.last[0])}" r="6" fill="${p.board[p.last[0]][p.last[1]] === 1 ? '#FDE68A' : '#1D4ED8'}"/>`;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<rect class="go-hit" x="${at(c) - gap / 2}" y="${at(r) - gap / 2}" width="${gap}" height="${gap}" fill="transparent" data-act="go-place" data-r="${r}" data-c="${c}"/>`;
  return s + '</svg>';
}
function goHTML() {
  const p = play;
  const modes = `<div class="go-modes seg" role="group" aria-label="바둑 모드">
      <button class="seg-btn ${p.mode === 'puzzle' ? 'on' : ''}" data-act="go-mode" data-v="puzzle" aria-pressed="${p.mode === 'puzzle'}">따먹기 퍼즐</button>
      <button class="seg-btn ${p.mode === 'ai' ? 'on' : ''}" data-act="go-mode" data-v="ai" aria-pressed="${p.mode === 'ai'}">AI와 두기</button>
      <button class="seg-btn ${p.mode === 'duo' ? 'on' : ''}" data-act="go-mode" data-v="duo" aria-pressed="${p.mode === 'duo'}">2인 대결</button>
    </div>`;
  let top = '';
  let controls = '';
  if (p.mode === 'puzzle') {
    top = `<div class="go-info"><b>따먹기 퍼즐 ${p.stage + 1} / ${GO_PUZZLES.length}</b><span>흰 돌이 숨 쉴 수 있는 마지막 빈 칸을 막아 잡아요. 시간 제한 없어요.</span></div>
      <div class="go-stages">${GO_PUZZLES.map((_, i) => `<button class="chip ${p.stage === i ? 'on' : ''}" data-act="go-stage" data-v="${i}">${i + 1}</button>`).join('')}</div>`;
    controls = `<button class="btn" data-act="go-hint">${p.hint ? '💡 힌트 끄기' : '💡 힌트 보기'}</button><button class="btn" data-act="go-reset">🔄 이 퍼즐 다시</button>`;
  } else if (p.mode === 'ai') {
    top = `<div class="go-info"><b>AI와 두기 · ${p.size}×${p.size} · 내가 흑 ${ic('star', 'sm')}</b><span>5목을 잇거나 돌 5개를 잡으면 이겨요. 로봇은 쉽게 둬요.</span></div>
      <div class="go-caps"><span><i class="go-dot black sm"></i> 내가 잡은 돌 <b>${p.cap[1]}</b></span><span><i class="go-dot white sm"></i> 로봇이 잡은 돌 <b>${p.cap[2]}</b></span></div>`;
    controls = `<button class="btn" data-act="go-reset">🔄 다시 두기</button>`;
  } else {
    top = `<div class="go-turn ${p.turn === 1 ? 'black' : 'white'}">
        <span class="go-dot ${p.turn === 1 ? 'black' : 'white'}"></span>
        <div class="go-turn-t"><b>지금 차례 · ${p.turn === 1 ? '1번 별님' : '2번 달님'} (${p.turn === 1 ? '흑' : '백'})</b><span>같은 태블릿에서 번갈아 두는 오프라인 2인 대결이에요</span></div>
      </div>
      <div class="go-caps">
        <span><i class="go-dot black sm"></i> 1번 별님(흑) 잡은 돌 <b>${p.cap[1]}</b></span>
        <span><i class="go-dot white sm"></i> 2번 달님(백) 잡은 돌 <b>${p.cap[2]}</b></span>
      </div>
      <div class="go-size-row"><span>판 크기</span><div class="seg" role="group" aria-label="판 크기"><button class="seg-btn ${p.size === 5 ? 'on' : ''}" data-act="go-size" data-v="5">5×5</button><button class="seg-btn ${p.size === 7 ? 'on' : ''}" data-act="go-size" data-v="7">7×7</button></div></div>`;
    controls = `<button class="btn" data-act="go-undo">↩ 한 수 무르기</button><button class="btn" data-act="go-pass">⏭ 한 수 쉬기</button><button class="btn" data-act="go-reset">🔄 다시 두기</button>`;
  }
  const banner = p.done ? `<div class="go-banner">
      <b>${esc(p.msg)}</b>
      <span>${p.mode === 'puzzle' ? (p.stage < GO_PUZZLES.length - 1 ? '다음 퍼즐에 도전해 볼까요?' : '잡기 퍼즐 3단계를 모두 완성했어요!') : (p.mode === 'duo' ? '한 판 더 어때요?' : '다시 도전해 볼까요?')}</span>
      ${p.mode === 'puzzle' ? `<button class="btn primary big" data-act="go-next">${p.stage < GO_PUZZLES.length - 1 ? '다음 퍼즐' : '처음부터 다시'} ${ic('arrow', 'sm')}</button>` : `<button class="btn primary big" data-act="go-reset">다시 두기</button>`}
    </div>` : '';
  return `${playTabs('go')}${playWhyHTML('go')}
  <section class="go card">
    ${modes}
    ${top}
    <div class="go-board-wrap">${goBoardSVG(p)}</div>
    <div class="go-msg ${p.msgKind}" role="status" aria-live="polite">${esc(p.msg)}</div>
    ${banner}
    <div class="go-ctrls">${controls}</div>
  </section>`;
}

/* ---------- 체스 화면 ---------- */
function chessBoardSVG(p) {
  const gap = 62, pad = 36, inner = 4 * gap, W = inner + pad * 2, off = 6; const at = (i) => pad + i * gap;
  let s = `<svg class="ch-svg" viewBox="${-off} ${-off} ${W + off * 2} ${W + off * 2}" role="img" aria-label="미니 체스판">`;
  s += `<rect x="${-off + 4}" y="${-off + 4}" width="${W + off * 2 - 8}" height="${W + off * 2 - 8}" rx="18" fill="#FFFFFF" stroke="#E6E8EC" stroke-width="2"/>`;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if ((r + c) % 2 === 1) s += `<rect x="${at(c) - gap / 2}" y="${at(r) - gap / 2}" width="${gap}" height="${gap}" fill="#F4F7FC"/>`;
  for (let i = 0; i < 5; i++) s += `<line x1="${at(0)}" y1="${at(i)}" x2="${at(4)}" y2="${at(i)}" stroke="#E6E8EC" stroke-width="2"/><line x1="${at(i)}" y1="${at(0)}" x2="${at(i)}" y2="${at(4)}" stroke="#E6E8EC" stroke-width="2"/>`;
  p.moves.forEach(([r, c]) => { s += `<circle cx="${at(c)}" cy="${at(r)}" r="${gap * 0.19}" fill="#1D4ED8" opacity=".82" class="ch-glow"/>`; });
  p.puzzle.rocks.forEach(([r, c]) => { s += `<circle cx="${at(c)}" cy="${at(r)}" r="${gap * 0.3}" fill="#CBD5E1"/><circle cx="${at(c) - 7}" cy="${at(r) - 7}" r="7" fill="#E2E8F0"/>`; });
  p.stars.forEach(([r, c]) => { s += `<text x="${at(c)}" y="${at(r) + 12}" text-anchor="middle" font-size="36" fill="#F59E0B">⭐</text>`; });
  const pr = p.pos[0], pc = p.pos[1];
  s += `<circle cx="${at(pc)}" cy="${at(pr)}" r="${gap * 0.4}" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="3"/>`;
  s += `<text x="${at(pc)}" y="${at(pr) + 15}" text-anchor="middle" font-size="44" fill="#1D4ED8" font-family="'DejaVu Sans', 'Noto Sans Symbols 2', 'Segoe UI Symbol', serif">${p.puzzle.glyph}</text>`;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) s += `<rect class="ch-hit" x="${at(c) - gap / 2}" y="${at(r) - gap / 2}" width="${gap}" height="${gap}" fill="transparent" data-act="ch-cell" data-r="${r}" data-c="${c}"/>`;
  return s + '</svg>';
}
function chessHTML() {
  const p = play;
  const total = p.collected + p.stars.length;
  return `${playTabs('chess')}${playWhyHTML('chess')}
  <section class="ch card">
    <div class="ch-top">
      <div class="ch-t"><b>${p.stage + 1} / ${CHESS_PUZZLES.length} · ${p.puzzle.name} ${p.puzzle.glyph}</b><span>${p.puzzle.how} 빛나는 칸으로 별을 모아요. 글을 몰라도 1초면 알 수 있어요!</span></div>
      <button class="btn sm" data-act="speak" data-say="${enc(p.puzzle.tip)}" data-lang="ko-KR">${ic('speaker', 'sm')} 설명 듣기</button>
    </div>
    <div class="ch-stages">${CHESS_PUZZLES.map((z, i) => `<button class="chip ${p.stage === i ? 'on' : ''}" data-act="ch-stage" data-v="${i}">${i + 1} ${z.name}</button>`).join('')}</div>
    <div class="ch-board-wrap">${chessBoardSVG(p)}</div>
    <div class="ch-status">
      <span class="ch-stars">⭐ 모은 별 <b>${p.collected}</b> / ${total}</span>
      <span class="ch-msg ${p.msgKind}" role="status" aria-live="polite">${esc(p.msg)}</span>
      <button class="btn sm" data-act="ch-restart">🔄 이 단계 다시</button>
    </div>
    ${p.stageDone ? `<div class="ch-next"><b>${esc(p.msg)}</b><button class="btn primary big" data-act="ch-next">${p.stage < CHESS_PUZZLES.length - 1 ? '다음 단계' : '처음부터 다시'} ${ic('arrow', 'sm')}</button></div>` : ''}
  </section>`;
}

/* ============================================================
   v3 — 창의력 코너: 내가 만드는 이야기 · 내 그림 앨범 · 그림 일기
   ============================================================ */
function creatorHTML() {
  const c = play;
  const tabs = [['create', '📖 책 만들기'], ['shelf', '📚 내 책장'], ['album', '🖼 내 그림 앨범'], ['diary', '📒 그림 일기']];
  let body = '';
  if (c.tab === 'create') body = c.editing ? bookEditorHTML() : (c.wizard ? wizardHTML() : creatorIntroHTML());
  else if (c.tab === 'shelf') body = shelfHTML();
  else if (c.tab === 'album') body = c.albumOpen ? albumDetailHTML() : albumHTML();
  else body = c.diaryEdit ? diaryEditorHTML() : diaryHTML();
  return `${playTabs('creator')}${playWhyHTML('creator')}
  <div class="c-tabs" role="tablist">${tabs.map(([id, label]) => `<button class="c-tab ${c.tab === id ? 'on' : ''}" data-act="c-tab" data-v="${id}" role="tab" aria-selected="${c.tab === id}">${label}</button>`).join('')}</div>
  <div class="c-body">${body}</div>
  <div class="maker-note" id="makerNote" role="status" aria-live="polite"></div>`;
}
function creatorIntroHTML() {
  const books = getMyBooks(learner);
  return `<section class="c-hero card">
    <div class="c-hero-t"><p class="c-kick">주인공 · 장소 · 물건 · 결말을 고르면 이야기가 뚝딱!</p><h2>오늘은 어떤 이야기를 만들까요?</h2><span>골라서 만들고, 직접 그리고 말해서 나만의 그림책을 완성해요.</span></div>
    <div class="c-hero-e" aria-hidden="true">🐰 🌳 ☂️ ✨</div>
    <div class="c-actions">
      <button class="btn primary big" data-act="wiz-start">${ic('play', 'sm')} 새 그림책 만들기</button>
      ${books.length ? `<button class="btn big" data-act="c-tab" data-v="shelf">📚 내 책장 (${books.length}권)</button>` : ''}
    </div>
  </section>
  <div class="c-mini-row">
    <button class="c-mini card" data-act="c-tab" data-v="album"><span>🖼</span><b>내 그림 앨범</b><em>스케치북 그림을 찍어 올리고, 같은 그림에 날짜별 새 이야기 붙이기</em><small>${getAlbum(learner).length}장</small></button>
    <button class="c-mini card" data-act="c-tab" data-v="diary"><span>📒</span><b>그림 일기</b><em>오늘 기분과 그림, 한두 줄 이야기로 오늘을 남겨요</em><small>${getDiary(learner).length}편</small></button>
  </div>`;
}
function wizardHTML() {
  const w = play.wizard;
  if (w.step >= 4) {
    const h = myStoryFind('hero', w.hero), p = myStoryFind('place', w.place), it = myStoryFind('item', w.item), en = myStoryFind('ending', w.ending);
    const lines = buildStoryPages(w);
    return `<section class="wiz card">
      <div class="wiz-head"><button class="btn sm" data-act="wiz-back">← 바꾸기</button><div class="wiz-dots">${MYSTORY_STEPS.map((_, i) => `<i class="past"></i>`).join('')}</div><span class="wiz-kick">준비 완료!</span></div>
      <h2 class="wiz-q">이야기가 뚝딱 완성됐어요!</h2>
      <p class="wiz-sub">다음 화면에서 4쪽 그림을 그리고 문장을 다듬을 수 있어요.</p>
      <div class="wiz-sum"><span>${h.e} ${h.label}</span><span>${p.e} ${p.label}</span><span>${it.e} ${it.label}</span><span>${en.e} ${en.label}</span></div>
      <div class="wiz-lines">${lines.map((t, i) => `<p><span>${i + 1}쪽</span>${esc(t)}</p>`).join('')}</div>
      <div class="c-actions">
        <button class="btn primary big" data-act="wiz-build">✏️ 그림 그리고 문장 다듬기</button>
        <button class="btn" data-act="wiz-start">🔄 처음부터 다시 고르기</button>
      </div>
    </section>`;
  }
  const step = MYSTORY_STEPS[w.step]; const opts = MYSTORY_OPTS[step.key]; const chosen = w[step.key];
  return `<section class="wiz card">
    <div class="wiz-head">
      ${w.step > 0 ? `<button class="btn sm" data-act="wiz-back">← 이전</button>` : `<span></span>`}
      <div class="wiz-dots">${MYSTORY_STEPS.map((_, i) => `<i class="${i === w.step ? 'on' : (i < w.step ? 'past' : '')}"></i>`).join('')}</div>
      <span class="wiz-kick">${step.kick}</span>
    </div>
    <h2 class="wiz-q">${step.q}</h2>
    <p class="wiz-sub">${step.sub} · 누르면 소리로 이름을 읽어 줘요</p>
    <div class="wiz-grid">
      ${opts.map(o => `<button class="wiz-tile ${chosen === o.id ? 'on' : ''}" data-act="wiz-pick" data-v="${o.id}" aria-label="${o.label}">
        <span class="wiz-e">${o.e}</span><b>${o.label}</b>
      </button>`).join('')}
    </div>
    <div class="wiz-foot"><button class="btn" data-act="speak" data-say="${enc(step.q)}" data-lang="ko-KR">${ic('speaker', 'sm')} 질문 듣기</button></div>
  </section>`;
}
function padHTML(id) {
  return `<div class="pad" data-pad="${id}">
    <canvas class="pad-canvas" id="pad-${id}" width="480" height="300" aria-label="그림 그리는 칸"></canvas>
    <div class="pad-bar">
      <div class="pad-colors" role="group" aria-label="색 고르기">
        ${PAD_COLORS.map(c => `<button class="pad-col ${drawTool.color === c.v && drawTool.tool !== 'eraser' ? 'on' : ''}" style="--pc:${c.v}" data-act="pad-color" data-v="${c.v}" aria-label="${c.n} 색"></button>`).join('')}
      </div>
      <div class="pad-tools">
        <button class="pad-tool ${drawTool.tool === 'pen' && drawTool.size === 6 ? 'on' : ''}" data-act="pad-size" data-v="6">얇게</button>
        <button class="pad-tool ${drawTool.tool === 'pen' && drawTool.size === 14 ? 'on' : ''}" data-act="pad-size" data-v="14">굵게</button>
        <button class="pad-tool ${drawTool.tool === 'eraser' ? 'on' : ''}" data-act="pad-tool" data-v="eraser">지우개</button>
        <button class="pad-tool" data-act="pad-undo">↶ 되돌리기</button>
        <button class="pad-tool" data-act="pad-clear">모두 지우기</button>
      </div>
    </div>
  </div>`;
}
function bookEditorHTML() {
  const ed = play.editing; const pi = play.editPage; const pg = ed.pages[pi];
  return `<div class="mb-head">
      <button class="btn sm" data-act="mb-exit">← 내 책장</button>
      <label class="mb-title-lab"><span>책 제목</span><input id="mbTitle" class="mb-title-in" type="text" maxlength="30" value="${esc(ed.title)}" aria-label="책 제목"></label>
    </div>
    <div class="mb-pages">${ed.pages.map((p, i) => `<button class="mb-ptab ${i === pi ? 'on' : ''}" data-act="mb-page" data-v="${i}" aria-pressed="${i === pi}">${i + 1}쪽${p.img ? ' 🎨' : ''}</button>`).join('')}</div>
    <div class="mb-editor">
      <div class="mb-draw">
        <div class="mb-draw-h"><b>${pi + 1}쪽 그림 그리기</b><span>손가락이나 펜으로 그려요</span></div>
        ${padHTML('book')}
      </div>
      <div class="mb-write">
        <label class="mb-lab" for="mbText">${pi + 1}쪽 이야기</label>
        <div class="mb-mic-row">
          <input id="mbText" class="mb-text-in" type="text" maxlength="90" placeholder="이 쪽에 어떤 일이 일어났나요?" value="${esc(pg.text)}">
          <button class="btn mic-btn" data-act="mic" data-target="mb">🎤 말해서 쓰기</button>
        </div>
        <p class="mb-tip">그림을 안 그려도 돼요! 그림이 없으면 이야기에 맞춰 그림이 대신 나와요.</p>
        <div class="mb-nav">
          <button class="btn" data-act="mb-page" data-v="${Math.max(0, pi - 1)}" ${pi === 0 ? 'disabled' : ''}>← 이전 쪽</button>
          <button class="btn" data-act="mb-page" data-v="${Math.min(ed.pages.length - 1, pi + 1)}" ${pi === ed.pages.length - 1 ? 'disabled' : ''}>다음 쪽 →</button>
        </div>
        <div class="mb-saved-state ${ed.saved ? 'on' : ''}">${ed.saved ? ic('check', 'sm') + ' 내 책장에 저장됨' : '아직 저장 전이에요'}</div>
      </div>
    </div>
    <div class="mb-actions">
      <button class="btn primary big" data-act="mb-save-read">${ic('play', 'sm')} 저장하고 읽어 주기</button>
      <button class="btn big" data-act="mb-save">${ic('book', 'sm')} 내 책장에 저장</button>
    </div>`;
}
function shelfHTML() {
  const books = getMyBooks(learner);
  return `<div class="sh-head">
      <div><b>내 책장</b><span>${books.length} / ${LIMIT.mybooks}권 · 최대 ${LIMIT.mybooks}권까지 보관해요</span></div>
      <button class="btn primary" data-act="wiz-start">＋ 새 그림책 만들기</button>
    </div>
    ${books.length ? `<div class="sh-grid">${books.map(b => `<article class="sh-card card">
      <button class="sh-open" data-act="mb-read" data-id="${b.id}" aria-label="${esc(b.title)} 읽어 주기">
        <span class="sh-thumb">${b.pages && b.pages[0] && b.pages[0].img ? `<img src="${b.pages[0].img}" alt="">` : `<span class="sh-emoji">${b.emoji || '📖'}</span>`}</span>
        <span class="sh-meta"><b>${esc(b.title)}</b><span>${esc(b.date || '')} · ${(b.pages || []).length}쪽</span></span>
      </button>
      <div class="sh-btns">
        <button class="btn sm primary" data-act="mb-read" data-id="${b.id}">${ic('play', 'sm')} 읽어 주기</button>
        <button class="btn sm" data-act="mb-edit" data-id="${b.id}">고치기</button>
        <button class="btn sm" data-act="mb-del" data-id="${b.id}">삭제</button>
      </div>
    </article>`).join('')}</div>` : `<div class="card empty-card">아직 만든 책이 없어요. <b>새 그림책 만들기</b>로 첫 이야기를 만들어 봐요!</div>`}`;
}
function albumHTML() {
  const items = getAlbum(learner);
  return `<div class="al-head">
      <div><b>내 그림 앨범</b><span>${items.length} / ${LIMIT.album}장 · 스케치북에 그린 그림을 찍어 올려요</span></div>
      <label class="btn primary file-btn">📷 그림 찍어 올리기<input type="file" accept="image/*" capture="environment" id="albumFile" class="file-in" aria-label="그림 사진 찍기 또는 올리기"></label>
    </div>
    <p class="al-tip">같은 그림도 오늘과 내일 이야기가 달라요. 그림을 누르면 <b>날짜별 새 이야기</b>를 붙일 수 있어요.</p>
    ${items.length ? `<div class="al-grid">${items.map(it => `<button class="al-card card" data-act="al-open" data-id="${it.id}">
      <span class="al-img"><img src="${it.img}" alt="그린 그림"></span>
      <span class="al-meta"><b>${esc(it.date || '')}</b><span>이야기 ${(it.stories || []).length}개</span></span>
    </button>`).join('')}</div>` : `<div class="card empty-card">아직 앨범이 비어 있어요. 스케치북 그림을 사진으로 찍어 올려 보세요!</div>`}`;
}
function albumDetailHTML() {
  const it = getAlbum(learner).find(x => x.id === play.albumOpen);
  if (!it) { play.albumOpen = null; return albumHTML(); }
  const stories = it.stories || [];
  return `<button class="btn sm" data-act="al-back">← 앨범</button>
    <section class="ad card">
      <div class="ad-img"><img src="${it.img}" alt="그린 그림"></div>
      <div class="ad-side">
        <p class="ad-date">${esc(it.date || '')}에 그린 그림</p>
        <button class="btn primary big" data-act="al-newstory">＋ 오늘의 새 이야기 붙이기</button>
        ${play.albumAdding ? `<div class="ad-add">
          <div class="mb-mic-row"><input id="albStoryText" class="mb-text-in" type="text" maxlength="120" placeholder="오늘 이 그림을 보고 어떤 이야기가 떠올랐나요?" value="${esc(play.albumDraft || '')}">
          <button class="btn mic-btn" data-act="mic" data-target="album">🎤 말해서 쓰기</button></div>
          <div class="ad-add-btns"><button class="btn primary" data-act="al-save-story">이야기 붙이기</button><button class="btn" data-act="al-cancel-story">취소</button></div>
        </div>` : ''}
        <span class="ad-del"><button class="btn sm" data-act="al-del" data-id="${it.id}">이 그림 삭제</button></span>
      </div>
    </section>
    <section class="ad-stories">
      <div class="sec"><h2>이 그림에 붙인 이야기</h2><span>${stories.length}개 · 날짜마다 새 이야기를 쌓아요</span></div>
      ${stories.length ? stories.map((s, i) => `<article class="ad-story card">
        <div class="ad-s-head"><b>${esc(s.date || '')}</b><span class="ad-s-ops">
          <button class="btn sm" data-act="al-say" data-i="${i}">${ic('speaker', 'sm')} 읽어 주기</button>
          <button class="btn sm" data-act="al-story-del" data-i="${i}">삭제</button></span></div>
        <p>${esc(s.text || '')}</p>
      </article>`).join('') : `<div class="card empty-card">아직 붙인 이야기가 없어요. [+ 오늘의 새 이야기 붙이기]를 눌러 보세요!</div>`}
    </section>`;
}
function diaryHTML() {
  const items = getDiary(learner);
  return `<div class="dy-head">
      <div><b>그림 일기</b><span>${items.length} / ${LIMIT.diary}편 · 오늘의 기분과 그림, 한두 줄 이야기</span></div>
      <button class="btn primary" data-act="dy-new">＋ 오늘 일기 쓰기</button>
    </div>
    ${items.length ? `<div class="dy-timeline">${items.map((d, i) => `<article class="dy-card card">
      <div class="dy-top">
        <span class="dy-mood">${d.moodE || '😊'} ${esc(d.moodLabel || '')}</span>
        <b>${esc(d.date || '')}</b>
        <span class="dy-ops"><button class="btn sm" data-act="dy-say" data-i="${i}">${ic('speaker', 'sm')} 읽어 주기</button><button class="btn sm" data-act="dy-del" data-i="${i}">삭제</button></span>
      </div>
      ${d.img ? `<div class="dy-img"><img src="${d.img}" alt="일기 그림"></div>` : ''}
      <p class="dy-text">${esc(d.text || '')}</p>
    </article>`).join('')}</div>` : `<div class="card empty-card">아직 쓴 그림 일기가 없어요. 오늘 기분과 그림을 일기로 남겨 보세요!</div>`}`;
}
function diaryEditorHTML() {
  const d = play.diaryEdit;
  return `<div class="dy-e-head"><button class="btn sm" data-act="dy-cancel">← 그림 일기</button><b>${fmtDate(new Date())} 그림 일기</b></div>
    <section class="dy-ed card">
      <div class="dy-row"><span class="dy-lab">오늘 기분은?</span>
        <div class="dy-moods">${DIARY_MOODS.map(m => `<button class="dy-mood-btn ${d.mood === m.id ? 'on' : ''}" data-act="dy-mood" data-v="${m.id}" aria-pressed="${d.mood === m.id}"><span>${m.e}</span><b>${m.label}</b></button>`).join('')}</div>
      </div>
      <div class="dy-row"><span class="dy-lab">오늘 그림</span>
        <div class="dy-pic-row">
          <span class="dy-pic-hint">🎨 아래에 직접 그리거나</span>
          <label class="btn sm file-btn">📷 사진 올리기<input type="file" accept="image/*" capture="environment" id="diaryFile" class="file-in" aria-label="일기 그림 사진 올리기"></label>
          <span class="dy-pic-hint">사진 위에 더 그려도 돼요</span>
        </div>
        ${padHTML('diary')}
      </div>
      <div class="dy-row"><span class="dy-lab">오늘 이야기</span>
        <div class="mb-mic-row">
          <input id="diaryText" class="mb-text-in" type="text" maxlength="110" placeholder="오늘 어떤 일이 있었나요?" value="${esc(d.text || '')}">
          <button class="btn mic-btn" data-act="mic" data-target="diary">🎤 말해서 쓰기</button>
        </div>
      </div>
      <div class="mb-actions"><button class="btn primary big" data-act="dy-save">💾 일기 저장</button><button class="btn" data-act="dy-cancel">취소</button></div>
    </section>`;
}

/* ---------- 그림판 (Canvas) ---------- */
function initPads() {
  document.querySelectorAll('#play .pad-canvas').forEach(cv => {
    const id = cv.id.replace('pad-', '');
    const reg = padReg[id]; if (!reg) return;
    attachPad(cv, reg);
  });
}
function attachPad(cv, reg) {
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const paintBg = () => { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); };
  paintBg();
  const BLANK = cv.toDataURL('image/png');
  const cur = reg.get && reg.get();
  if (cur) { const im = new Image(); im.onload = () => { try { ctx.drawImage(im, 0, 0, W, H); } catch (e) { /* ignore */ } }; im.src = cur; }
  padUndo[cv.id] = [];
  let drawing = false, lastX = 0, lastY = 0, before = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / (r.width || W), (e.clientY - r.top) * H / (r.height || H)]; };
  const commit = () => {
    let url = '';
    try { url = cv.toDataURL('image/webp', 0.7); } catch (e) { url = ''; }
    if (!url || url.indexOf('data:image') !== 0) { try { url = cv.toDataURL('image/png'); } catch (e) { url = ''; } }
    if (reg.set) reg.set(url);
  };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    drawing = true;
    const p = pos(e); lastX = p[0]; lastY = p[1];
    before = cv.toDataURL('image/png');
    const er = drawTool.tool === 'eraser';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = er ? '#FFFFFF' : drawTool.color; ctx.fillStyle = er ? '#FFFFFF' : drawTool.color;
    ctx.lineWidth = er ? 26 : drawTool.size;
    ctx.beginPath(); ctx.arc(lastX, lastY, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drawing) return; e.preventDefault();
    const p = pos(e);
    ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(p[0], p[1]); ctx.stroke();
    lastX = p[0]; lastY = p[1];
  });
  const end = (e) => {
    if (!drawing) return; drawing = false;
    if (before) { const st = padUndo[cv.id]; st.push(before); if (st.length > 8) st.shift(); }
    if (e && e.pointerId != null) { try { cv.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    commit();
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.__undo = () => {
    const st = padUndo[cv.id];
    if (!st || !st.length) { setMakerNote('되돌릴 획이 없어요'); return; }
    const url = st.pop(); paintBg();
    const im = new Image();
    im.onload = () => { ctx.drawImage(im, 0, 0, W, H); if (reg.set) reg.set(url === BLANK ? '' : url); };
    im.src = url;
  };
  cv.__clear = () => {
    const st = padUndo[cv.id];
    st.push(cv.toDataURL('image/png')); if (st.length > 8) st.shift();
    paintBg(); if (reg.set) reg.set('');
    setMakerNote('그림을 모두 지웠어요. 되돌리기로 다시 살릴 수 있어요');
  };
  const active = cv.classList.add('pad-ready');
  return active;
}
function activePad() { return document.querySelector('#play .pad-canvas'); }
function syncPadUI() {
  document.querySelectorAll('#play .pad-col').forEach(b => b.classList.toggle('on', drawTool.tool !== 'eraser' && b.dataset.v === drawTool.color));
  document.querySelectorAll('#play .pad-tool').forEach(b => {
    const a = b.dataset.act, v = b.dataset.v;
    if (a === 'pad-size') b.classList.toggle('on', drawTool.tool === 'pen' && Number(v) === drawTool.size);
    if (a === 'pad-tool') b.classList.toggle('on', drawTool.tool === 'eraser');
  });
}

/* ---------- 말해서 쓰기 (SpeechRecognition + 안전 폴백) ---------- */
function joinSpoken(cur, add) { const c = String(cur || '').trim(); return c ? c + ' ' + add : add; }
function applySpeechText(target, txt) {
  if (target === 'mb' && play && play.editing) {
    const pg = play.editing.pages[play.editPage]; pg.text = joinSpoken(pg.text, txt);
    const inp = document.getElementById('mbText'); if (inp) { inp.value = pg.text; inp.focus(); }
  } else if (target === 'diary' && play && play.diaryEdit) {
    play.diaryEdit.text = joinSpoken(play.diaryEdit.text, txt);
    const inp = document.getElementById('diaryText'); if (inp) { inp.value = play.diaryEdit.text; inp.focus(); }
  } else if (target === 'album' && play) {
    play.albumDraft = joinSpoken(play.albumDraft, txt);
    const inp = document.getElementById('albStoryText'); if (inp) { inp.value = play.albumDraft; inp.focus(); }
  }
}
function startMic(target) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { setMakerNote('이 기기에선 직접 글자로 입력할 수 있어요. 입력칸에 써 주세요!'); return; }
  if (micListening) { stopMic(); setMakerNote('듣기를 멈췄어요. 직접 글자로 고쳐 써도 돼요.'); return; }
  try {
    const rec = new SR();
    rec.lang = 'ko-KR'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onstart = () => { micListening = true; setMakerNote('듣고 있어요… 하고 싶은 이야기를 말해 보세요'); updateMicBtns(); };
    rec.onresult = (e) => {
      let txt = '';
      try { txt = (e.results[0][0].transcript || '').trim(); } catch (err) { txt = ''; }
      if (txt) { applySpeechText(target, txt); setMakerNote('잘 들었어요! 필요하면 입력칸에서 고쳐 써도 돼요'); sfx('ok'); }
      else setMakerNote('잘 안 들렸어요. 다시 말하거나 직접 글자로 입력해요');
    };
    rec.onerror = (e) => {
      const code = e && e.error;
      micListening = false; updateMicBtns();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') setMakerNote('마이크를 쓸 수 없어요. 이 기기에선 직접 글자로 입력할 수 있어요');
      else if (code === 'no-speech') setMakerNote('잘 안 들렸어요. 다시 눌러 말하거나 직접 글자로 입력해요');
      else setMakerNote('이 기기에선 직접 글자로 입력할 수 있어요');
    };
    rec.onend = () => { micListening = false; micRec = null; updateMicBtns(); };
    micRec = rec;
    rec.start();
  } catch (err) {
    micListening = false; micRec = null; updateMicBtns();
    setMakerNote('이 기기에선 직접 글자로 입력할 수 있어요');
  }
}

/* ---------- 그림 파일 → 가볍게 압축 (최대 480px, webp 0.65 → jpeg) ---------- */
function fileToImage(file, cb) {
  const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => cb(im); im.onerror = () => cb(null); im.src = String(fr.result); };
  fr.onerror = () => cb(null);
  fr.readAsDataURL(file);
}
function shrinkImage(im, maxSide, cb) {
  try {
    const w0 = im.naturalWidth || im.width || 480, h0 = im.naturalHeight || im.height || 300;
    const sc = Math.min(1, maxSide / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * sc)), h = Math.max(1, Math.round(h0 * sc));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); ctx.drawImage(im, 0, 0, w, h);
    let url = '';
    try { url = cv.toDataURL('image/webp', 0.65); } catch (e) { url = ''; }
    if (!url || url.indexOf('data:image/webp') !== 0) { try { url = cv.toDataURL('image/jpeg', 0.72); } catch (e) { url = ''; } }
    cb(url || '');
  } catch (e) { cb(''); }
}
function handleImageFile(file, mode) {
  if (!file) return;
  if (file.size > 25 * 1024 * 1024) { toast('사진이 너무 커요. 25MB 이하 사진을 골라 주세요'); return; }
  fileToImage(file, (im) => {
    if (!im) { toast('사진을 불러오지 못했어요. 다른 사진으로 해 볼까요?'); return; }
    shrinkImage(im, 480, (url) => {
      if (!url) { toast('사진을 저장하기 어려워요. 다른 사진으로 해 볼까요?'); return; }
      if (mode === 'album') {
        const item = { id: newId('al'), img: url, date: todayKey(), createdAt: Date.now(), stories: [] };
        const res = saveAlbumItem(learner, item);
        if (!res.ok) { toast('앨범 저장 공간이 부족해요. 오래된 그림을 정리해 주세요'); return; }
        play.tab = 'album'; play.albumOpen = item.id; play.albumAdding = false; play.albumDraft = '';
        toast(res.trimmed ? `앨범에 저장했어요 (최대 ${LIMIT.album}장이라 오래된 그림부터 정리)` : '앨범에 저장했어요! 오늘의 이야기를 붙여 보세요');
        sfx('ok'); renderPlay();
        setMakerNote('그림을 앨범에 담았어요. [+ 오늘의 새 이야기 붙이기]를 눌러 보세요!');
      } else if (mode === 'diary' && play && play.diaryEdit) {
        play.diaryEdit.img = url; sfx('ok'); renderPlay();
        setMakerNote('오늘 그림으로 담았어요. 필요하면 위에 더 그려도 돼요!');
      }
    });
  });
}

/* ---------- 책 저장 도우미 ---------- */
function persistEditingBook(silent) {
  if (!play || !play.editing) return false;
  const ed = play.editing;
  const ti = document.getElementById('mbTitle'); if (ti) ed.title = ti.value;
  ed.title = String(ed.title || '나의 그림책').trim() || '나의 그림책';
  ed.updatedAt = Date.now(); ed.date = ed.date || todayKey();
  const res = saveMyBook(learner, JSON.parse(JSON.stringify(ed)));
  if (res.ok) {
    ed.saved = true;
    if (res.trimmed) toast(`책장이 가득 차서 오래된 책부터 정리했어요 (최대 ${LIMIT.mybooks}권)`);
    else if (!silent) toast('내 책장에 저장했어요');
    return true;
  }
  toast('저장 공간이 부족해요. 오래된 책이나 사진을 정리해 주세요');
  return false;
}

/* ============================================================
   v3 — 이벤트 (생각 놀이 · 그림책 리더 · 원어민 영어 · 창의력)
   ============================================================ */
document.addEventListener('change', (e) => {
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'albumFile') { const f = t.files && t.files[0]; if (f) handleImageFile(f, 'album'); t.value = ''; }
  if (t.id === 'diaryFile') { const f = t.files && t.files[0]; if (f) handleImageFile(f, 'diary'); t.value = ''; }
});
document.addEventListener('input', (e) => {
  const t = e.target; if (!t || !t.id || !play) return;
  if (t.id === 'mbTitle' && play.editing) play.editing.title = t.value;
  else if (t.id === 'mbText' && play.editing) play.editing.pages[play.editPage].text = t.value;
  else if (t.id === 'diaryText' && play.diaryEdit) play.diaryEdit.text = t.value;
  else if (t.id === 'albStoryText') play.albumDraft = t.value;
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, val = el.dataset.val !== undefined ? el.dataset.val : el.dataset.v;

  /* 리더 */
  if (act === 'open-story') { startStory(Number(el.dataset.age), el.dataset.id); return; }
  if (act === 'rd-prev') { if (session) gotoReaderPage(session.page - 1); return; }
  if (act === 'rd-next') { if (session) gotoReaderPage(session.page + 1); return; }
  if (act === 'rd-first') { if (session) { session.page = 0; session.spoke = null; stopReaderTimers(); stopSpeak(); renderLesson(); } return; }
  if (act === 'rd-replay') { readerStart(); return; }
  if (act === 'rd-speed') {
    if (!session) return;
    settings.rdSpeed = val === 'slow' ? 'slow' : 'normal'; saveSettings();
    session.rdSpeed = settings.rdSpeed; session.spoke = null; stopReaderTimers(); stopSpeak(); renderLesson();
    return;
  }
  if (act === 'rd-auto') {
    if (!session) return;
    session.rdAuto = !session.rdAuto; settings.rdAuto = session.rdAuto; saveSettings();
    if (!session.rdAuto) clearTimeout(rdTurn);
    el.classList.toggle('on', session.rdAuto); el.setAttribute('aria-checked', session.rdAuto);
    const sp = el.querySelector('span'); if (sp) sp.textContent = '자동 넘기기 ' + (session.rdAuto ? '켜짐' : '꺼짐');
    toast(session.rdAuto ? '자동 넘기기를 켰어요. 다 읽으면 다음 쪽으로 넘어가요' : '자동 넘기기를 껐어요. 다 읽고 다음 쪽을 눌러 주세요');
    return;
  }
  if (act === 'mybook-save') {
    if (session && session.mybook) {
      const res = saveMyBook(session.child, JSON.parse(JSON.stringify(session.mybook)));
      if (res.ok) { toast(res.trimmed ? '내 책장에 저장했어요 (오래된 책부터 정리)' : '내 책장에 저장했어요!'); session.spoke = 'story-' + session.page; renderLesson(); }
      else toast('저장 공간이 부족해요. 내 책장에서 오래된 책을 지워 주세요');
    }
    return;
  }

  /* 원어민 영어 */
  if (act === 'en-hint') {
    settings.enHint = !settings.enHint; saveSettings();
    if (session && session.stage === 'concept') { session.spoke = 'concept'; renderLesson(); }
    else { state.tab = state.tab || 'concepts'; render(); }
    toast(settings.enHint ? '한글 발음 힌트를 켰어요' : '한글 발음 힌트를 껐어요');
    return;
  }
  if (act === 'en-say') {
    const age = Number(el.dataset.age); const w = (NATIVE_EN[age] || NATIVE_EN[5])[Number(el.dataset.i)]; if (!w) return;
    const rate = Number(el.dataset.rate) || 0.95;
    speakerReset();
    speakSeq([{ t: w.en, lang: 'en-US', rate }]);
    el.classList.add('playing'); setTimeout(() => el.classList.remove('playing'), 900);
    return;
  }
  if (act === 'clip') { openClip(el.dataset.cat, el.dataset.vid); return; }

  /* 놀이 오버레이 */
  if (act === 'open-play') { openPlay(el.dataset.play); return; }
  if (act === 'play-close') { closePlay(); return; }

  /* 스도쿠 */
  if (act === 'sud-cell') { if (play && play.kind === 'sudoku') { sudokuPlace(play, Number(el.dataset.r), Number(el.dataset.c)); renderPlay(); } return; }
  if (act === 'sud-sym') { if (play && play.kind === 'sudoku') { play.symSel = Number(el.dataset.i); renderPlay(); } return; }
  if (act === 'sud-hint') { if (play && play.kind === 'sudoku') { sudokuHint(play); renderPlay(); } return; }
  if (act === 'sud-new') { if (play && play.kind === 'sudoku') { const a = Number(el.dataset.age) || play.age; initSudoku(a); renderPlay(); } return; }

  /* 바둑 */
  if (act === 'go-mode') {
    if (!play || play.kind !== 'go') return;
    play.mode = val; play.stage = 0; play.hint = false; if (val === 'duo') play.size = 5;
    goResetBoard(); renderPlay(); return;
  }
  if (act === 'go-size') { if (play && play.kind === 'go' && play.mode === 'duo') { play.size = Number(val) === 7 ? 7 : 5; goResetBoard(); renderPlay(); } return; }
  if (act === 'go-place') { if (play && play.kind === 'go') { goPlace(Number(el.dataset.r), Number(el.dataset.c)); renderPlay(); } return; }
  if (act === 'go-hint') { if (play && play.kind === 'go') { play.hint = !play.hint; renderPlay(); } return; }
  if (act === 'go-next') { if (play && play.kind === 'go') { play.stage = play.stage < GO_PUZZLES.length - 1 ? play.stage + 1 : 0; goLoadPuzzle(); renderPlay(); } return; }
  if (act === 'go-reset') { if (play && play.kind === 'go') { goResetBoard(); renderPlay(); } return; }
  if (act === 'go-undo') { goUndo(); renderPlay(); return; }
  if (act === 'go-pass') { goPass(); renderPlay(); return; }
  if (act === 'go-stage') { if (play && play.kind === 'go') { play.stage = Number(val) || 0; play.mode = 'puzzle'; goLoadPuzzle(); renderPlay(); } return; }

  /* 체스 */
  if (act === 'ch-cell') { if (play && play.kind === 'chess') { chessTap(Number(el.dataset.r), Number(el.dataset.c)); renderPlay(); } return; }
  if (act === 'ch-stage') { if (play && play.kind === 'chess') { chessLoad(Number(val)); renderPlay(); } return; }
  if (act === 'ch-restart') { if (play && play.kind === 'chess') { chessLoad(play.stage); renderPlay(); } return; }
  if (act === 'ch-next') { if (play && play.kind === 'chess') { chessLoad(play.stage < CHESS_PUZZLES.length - 1 ? play.stage + 1 : 0); renderPlay(); } return; }

  /* 창의력 — 탭 · 마법사 · 편집기 */
  if (act === 'c-tab') { if (play && play.kind === 'creator') { play.tab = val; play.wizard = null; play.albumOpen = null; play.albumAdding = false; play.diaryEdit = null; renderPlay(); const p = document.getElementById('play'); if (p) p.scrollTop = 0; } return; }
  if (act === 'wiz-start') { if (play) { play.kind = 'creator'; play.tab = 'create'; play.editing = null; play.wizard = { step: 0, hero: null, place: null, item: null, ending: null }; renderPlay(); const p = document.getElementById('play'); if (p) p.scrollTop = 0; } return; }
  if (act === 'wiz-back') { if (play && play.wizard) { play.wizard.step = Math.max(0, play.wizard.step - 1); renderPlay(); } return; }
  if (act === 'wiz-pick') {
    if (!play || !play.wizard) return;
    const w = play.wizard; const step = MYSTORY_STEPS[w.step]; if (!step) return;
    const o = MYSTORY_OPTS[step.key].find(x => x.id === el.dataset.v); if (!o) return;
    w[step.key] = o.id; sfx('ok'); stopSpeak();
    speakSeq([{ t: o.label, lang: 'ko-KR', rate: 0.95 }]);
    w.step = w.step < 3 ? w.step + 1 : 4;
    renderPlay(); return;
  }
  if (act === 'wiz-build') {
    if (!play || !play.wizard) return;
    const w = play.wizard;
    const h = myStoryFind('hero', w.hero), it = myStoryFind('item', w.item);
    const sel = { hero: w.hero, place: w.place, item: w.item, ending: w.ending };
    play.editing = { id: newId('mb'), title: `${h.with_} ${it.label}`, emoji: h.e, sel, pages: buildStoryPages(sel).map(t => ({ text: t, img: '' })), date: todayKey(), createdAt: Date.now(), updatedAt: Date.now(), saved: false };
    play.editPage = 0; play.wizard = null; renderPlay();
    const p = document.getElementById('play'); if (p) p.scrollTop = 0;
    return;
  }
  if (act === 'mb-exit') { if (play) { play.editing = null; play.wizard = null; play.tab = 'shelf'; renderPlay(); } return; }
  if (act === 'mb-page') { if (play && play.editing) { play.editPage = Math.max(0, Math.min(play.editing.pages.length - 1, Number(val))); renderPlay(); } return; }
  if (act === 'mb-save') { if (persistEditingBook(false)) renderPlay(); return; }
  if (act === 'mb-save-read') {
    if (!play || !play.editing) return;
    if (!persistEditingBook(true)) return;
    const book = JSON.parse(JSON.stringify(play.editing));
    closePlay(); startMyBookRead(book); return;
  }
  if (act === 'mb-read') {
    const b = getMyBooks(learner).find(x => x.id === el.dataset.id); if (!b) return;
    closePlay(); startMyBookRead(JSON.parse(JSON.stringify(b))); return;
  }
  if (act === 'mb-edit') {
    const b = getMyBooks(learner).find(x => x.id === el.dataset.id); if (!b) return;
    play.tab = 'create'; play.wizard = null; play.editing = JSON.parse(JSON.stringify(b)); play.editing.saved = true; play.editPage = 0; renderPlay(); return;
  }
  if (act === 'mb-del') {
    const list = getMyBooks(learner).filter(x => x.id !== el.dataset.id);
    rawSet(K3.mybooks(learner), list); toast('내 책장에서 지웠어요'); renderPlay(); return;
  }

  /* 그림판 */
  if (act === 'pad-color') { drawTool.color = val; drawTool.tool = 'pen'; syncPadUI(); return; }
  if (act === 'pad-size') { drawTool.size = Number(val) || 6; drawTool.tool = 'pen'; syncPadUI(); return; }
  if (act === 'pad-tool') { drawTool.tool = drawTool.tool === 'eraser' ? 'pen' : 'eraser'; syncPadUI(); return; }
  if (act === 'pad-undo') { const cv = activePad(); if (cv && cv.__undo) cv.__undo(); return; }
  if (act === 'pad-clear') { const cv = activePad(); if (cv && cv.__clear) cv.__clear(); return; }

  /* 말해서 쓰기 */
  if (act === 'mic') { startMic(el.dataset.target || 'mb'); return; }

  /* 내 그림 앨범 */
  if (act === 'al-open') { if (play) { play.albumOpen = el.dataset.id; play.albumAdding = false; play.albumDraft = ''; renderPlay(); const p = document.getElementById('play'); if (p) p.scrollTop = 0; } return; }
  if (act === 'al-back') { if (play) { play.albumOpen = null; play.albumAdding = false; renderPlay(); } return; }
  if (act === 'al-newstory') { if (play) { play.albumAdding = true; play.albumDraft = ''; renderPlay(); const inp = document.getElementById('albStoryText'); if (inp) inp.focus(); } return; }
  if (act === 'al-cancel-story') { if (play) { play.albumAdding = false; renderPlay(); } return; }
  if (act === 'al-save-story') {
    if (!play || !play.albumOpen) return;
    const inp = document.getElementById('albStoryText');
    const text = String((inp && inp.value) || play.albumDraft || '').trim();
    if (!text) { setMakerNote('이야기를 한 줄 써 주세요. 🎤 말해서 쓰기도 돼요!'); return; }
    const list = getAlbum(learner); const it = list.find(x => x.id === play.albumOpen); if (!it) return;
    it.stories = it.stories || []; it.stories.unshift({ date: todayKey(), text, at: Date.now() });
    if (!rawSet(K3.album(learner), list)) { toast('저장 공간이 부족해요. 오래된 그림을 정리해 주세요'); return; }
    play.albumAdding = false; play.albumDraft = ''; toast('오늘의 이야기를 그림에 붙였어요'); sfx('ok'); renderPlay(); return;
  }
  if (act === 'al-say') {
    if (!play || !play.albumOpen) return;
    const it = getAlbum(learner).find(x => x.id === play.albumOpen); const s = it && (it.stories || [])[Number(el.dataset.i)];
    if (s) { speakerReset(); speakSeq([{ t: s.text, lang: 'ko-KR', rate: settings.rdSpeed === 'slow' ? 0.72 : 0.95 }]); }
    return;
  }
  if (act === 'al-story-del') {
    if (!play || !play.albumOpen) return;
    const list = getAlbum(learner); const it = list.find(x => x.id === play.albumOpen); if (!it) return;
    it.stories.splice(Number(el.dataset.i), 1); rawSet(K3.album(learner), list); toast('이야기를 지웠어요'); renderPlay(); return;
  }
  if (act === 'al-del') {
    const list = getAlbum(learner).filter(x => x.id !== el.dataset.id);
    rawSet(K3.album(learner), list); if (play) { play.albumOpen = null; play.albumAdding = false; }
    toast('앨범에서 그림을 지웠어요'); renderPlay(); return;
  }

  /* 그림 일기 */
  if (act === 'dy-new') { if (play) { play.diaryEdit = { mood: null, text: '', img: '' }; renderPlay(); const p = document.getElementById('play'); if (p) p.scrollTop = 0; } return; }
  if (act === 'dy-cancel') { if (play) { play.diaryEdit = null; renderPlay(); } return; }
  if (act === 'dy-mood') {
    if (!play || !play.diaryEdit) return;
    play.diaryEdit.mood = val; const m = DIARY_MOODS.find(x => x.id === val); if (m) { stopSpeak(); speakSeq([{ t: m.say, lang: 'ko-KR', rate: 0.95 }]); }
    sfx('ok'); renderPlay(); return;
  }
  if (act === 'dy-save') {
    if (!play || !play.diaryEdit) return;
    const d = play.diaryEdit; const inp = document.getElementById('diaryText'); const text = String((inp && inp.value) || d.text || '').trim();
    if (!d.mood && !text && !d.img) { setMakerNote('기분, 그림, 이야기 중 하나만 있어도 일기가 돼요!'); return; }
    const m = DIARY_MOODS.find(x => x.id === d.mood) || DIARY_MOODS[0];
    const item = { id: newId('dy'), date: todayKey(), createdAt: Date.now(), mood: d.mood || 'happy', moodE: m.e, moodLabel: m.label, img: d.img || '', text };
    const res = saveDiaryItem(learner, item);
    if (!res.ok) { toast('저장 공간이 부족해요. 오래된 일기를 정리해 주세요'); return; }
    play.diaryEdit = null; sfx('ok');
    toast(res.trimmed ? `그림 일기를 저장했어요 (최대 ${LIMIT.diary}건이라 오래된 일기부터 정리)` : '오늘의 그림 일기를 저장했어요');
    renderPlay(); return;
  }
  if (act === 'dy-say') {
    const d = getDiary(learner)[Number(el.dataset.i)]; if (!d) return;
    speakerReset();
    speakSeq([{ t: `${d.moodLabel || ''}. ${d.text || ''}`.trim(), lang: 'ko-KR', rate: settings.rdSpeed === 'slow' ? 0.72 : 0.95 }]);
    return;
  }
  if (act === 'dy-del') {
    const list = getDiary(learner); list.splice(Number(el.dataset.i), 1); rawSet(K3.diary(learner), list); toast('일기를 지웠어요'); renderPlay(); return;
  }
});

function speakerReset() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && play) { closePlay(); }
});

/* ============================================================
   v4 — 레벨 체크 이벤트 (부모 체크 · 확인 놀이 · 사회성 체크 · 리포트)
   ============================================================ */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'lv-begin') { diagBegin(); return; }
  if (act === 'lv-parent') { lvParentPick(Number(el.dataset.i), Number(el.dataset.v)); return; }
  if (act === 'lv-prev') { lvBack(); return; }
  if (act === 'lv-to-probe') { lvToProbe(); return; }
  if (act === 'lv-probe-opt') { lvProbePick(Number(el.dataset.i)); return; }
  if (act === 'lv-next-area') { lvNextArea(); return; }
  if (act === 'lv-social') { lvSocialPick(el.dataset.kind, Number(el.dataset.i), Number(el.dataset.v)); return; }
  if (act === 'lv-to-result') { lvToResult(); return; }
  if (act === 'lv-go') { lvGo(el.dataset.kind, el.dataset.subj, el.dataset.play); return; }
  if (act === 'lv-view') { openLv4Report(el.dataset.child || learner); return; }
  if (act === 'lv-print') { if (diag && diag.stage === 'result' && !diag.saved) lv4Save(); printLvReport(el.dataset.child || (diag ? diag.child : learner)); return; }
  if (act === 'lv-quit') { closeDiag(true); return; }
});

/* 시작 */
window.__winkBoot();
