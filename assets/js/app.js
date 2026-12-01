/* Digital Project Archive — renderer + motion (Anime.js v4) */
(() => {
  const P = window.PROJECTS || [];
  const ME = window.PROFILE || {};
  const page = document.body.dataset.page;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- source tags ---------- */
  const SRC = {
    code: '코드', readme: 'README', web: '배포 사이트', run: '로컬 실행', doc: '문서', sub: '과제 시스템', me: '본인', ask: '확인 필요',
  };
  const SRC_LONG = {
    code: '저장소 코드·커밋에서 확인', readme: 'README에 적힌 내용', web: '배포 사이트에서 직접 확인', run: '내 컴퓨터에서 직접 실행해 확인',
    doc: '소개서·과제 문서', sub: '과제 제출 시스템 기록', me: '본인이 직접 밝힌 내용·제공 자료', ask: '본인 확인이 필요한 내용',
  };
  const badge = (k) => `<span class="src ${k}" title="${esc(SRC_LONG[k] || '')}">${SRC[k] || k}</span>`;
  const T = (s) => {
    if (!s || s === '—') return '';
    const m = /^(code|readme|web|run|doc|sub|me|ask)\|(.*)$/s.exec(s);
    return m ? `${badge(m[1])} ${esc(m[2])}` : esc(s);
  };
  const list = (arr) => {
    const items = (arr || []).filter((x) => x && x !== '—');
    if (!items.length) return '<span style="color:var(--ink-3)">해당 없음</span>';
    return `<ul>${items.map((x) => `<li>${T(x)}</li>`).join('')}</ul>`;
  };
  const tileVars = (p) => `--c:${p.color};--k:${p.ink}`;
  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  /* ---------- chrome: header / footer / theme ---------- */
  const NAV = [['index.html', 'Home', 'home'], ['projects.html', 'Projects', 'projects'], ['about.html', 'About', 'about']];
  const header = `
    <a class="sr" href="#main">본문으로 건너뛰기</a>
    <header class="top"><div class="wrap">
      <a class="brand" href="index.html"><b>${esc(ME.nameEn || '')}</b><span>Project Archive</span></a>
      <nav class="nav" aria-label="주 메뉴">${NAV.map(([h, t, k]) => `<a href="${h}"${(page === k || (page === 'detail' && k === 'projects')) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <button class="theme-btn" id="themeBtn" aria-label="밝기 모드 바꾸기">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
      </button>
    </div></header>`;
  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="foot"><div class="wrap">
      <span>© 2026 ${esc(ME.name)} · 모든 화면은 실제 서비스·로컬 실행 화면입니다. 숫자는 직접 확인한 것만 적었습니다.</span>
      <span><a href="${ME.github}" target="_blank" rel="noopener">GitHub</a></span>
    </div></footer>`);
  try {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.dataset.theme = saved;
  } catch (e) { /* ignore */ }
  $('#themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme
      || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });

  /* ---------- motion ---------- */
  const A = window.anime;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = (ms) => (reduce ? 0 : ms);
  const showAll = () => $$('.will-reveal').forEach((el) => { el.style.opacity = 1; });
  const motion = {
    headline(sel) {
      if (!A || reduce) return;
      $$(sel).forEach((el) => {
        const { chars } = A.splitText(el, { chars: true, words: { wrap: 'clip' } });
        A.animate(chars, { y: { from: '110%' }, rotate: { from: 8 }, delay: A.stagger(D(22)), duration: D(800), ease: 'outExpo' });
      });
    },
    list(sel) {
      const els = $$(sel);
      if (!A || reduce) { els.forEach((e) => { e.style.opacity = 1; }); return; }
      A.animate(els, { y: [28, 0], opacity: [0, 1], delay: A.stagger(D(60)), duration: D(700), ease: 'out(3)' });
    },
    reveal(sel) {
      const els = $$(sel);
      if (!A || reduce || !('IntersectionObserver' in window)) { els.forEach((e) => { e.style.opacity = 1; }); return; }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          A.animate(en.target, { y: [36, 0], opacity: [0, 1], duration: D(800), ease: 'out(3)' });
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      els.forEach((e) => io.observe(e));
    },
    count(el) {
      const to = Number(el.dataset.to);
      if (!A || reduce || !to) { el.textContent = el.dataset.label || to; return; }
      const o = { v: 0 };
      A.animate(o, { v: to, duration: D(1400), ease: 'out(4)', onUpdate: () => { el.textContent = Math.round(o.v) + (el.dataset.suffix || ''); } });
    },
  };
  if (!A) showAll();

  /* ---------- shared bits ---------- */
  const coverImg = (p, cls = '') => {
    if (!p.cover) return '';
    const mo = !/-pc\.webp$/.test(p.cover) && !/01-main-pc|home-pc|start-pc/.test(p.cover);
    return `<img class="${cls} ${mo ? 'mo' : ''}" src="${p.cover}" alt="" loading="lazy">`;
  };
  const colorbar = () => `<nav class="colorbar" aria-label="프로젝트 바로가기">${P.map((p) => `<a href="project.html?id=${p.id}" style="${tileVars(p)}">${esc(p.title)}</a>`).join('')}</nav>`;
  const linkBtns = (p, cls = '') => {
    const L = p.links || {};
    const out = [`<a class="btn solid ${cls}" href="project.html?id=${p.id}">자세히 보기</a>`];
    if (L.live) out.push(`<a class="btn ${cls}" href="${L.live}" target="_blank" rel="noopener">사이트 ${ARROW}</a>`);
    if (L.repo) out.push(L.repoPrivate
      ? `<span class="btn ghost ${cls}" title="비공개 저장소">GitHub (비공개)</span>`
      : `<a class="btn ${cls}" href="${L.repo}" target="_blank" rel="noopener">GitHub ${ARROW}</a>`);
    return out.join('');
  };

  /* ================= HOME ================= */
  if (page === 'home') {
    const live = P.filter((p) => p.links && p.links.live).length;
    const featured = P.filter((p) => p.featured);
    const layout = ['big', 'tall', 'wide', 'wide', 'full'];
    const extra = P.filter((p) => !p.featured);
    $('#main').innerHTML = `
      <section class="hero"><div class="wrap">
        <span class="eyebrow">Main page · Digital Project Archive</span>
        <div class="hero-grid">
          <h1 class="display" id="heroTitle"><span class="split-line">My Digital</span><span class="split-line"><em>Projects</em></span></h1>
          <div class="hero-side will-reveal">
            <p class="lead kr-serif">${esc(ME.headline)}</p>
            <p style="margin:0;color:var(--ink-2)">${esc(ME.intro)}</p>
            <div class="chip-row">${['문제 정의', 'AI 서비스 기획', 'UX/UI', '바이브코딩', '검증·테스트'].map((c) => `<span class="chip">${c}</span>`).join('')}</div>
          </div>
        </div>
        <div class="stats will-reveal">
          <div class="stat"><b data-to="${P.length}" data-suffix="">0</b><span>전체 프로젝트</span></div>
          <div class="stat"><b data-to="${live}">0</b><span>지금 열리는 배포 사이트</span></div>
          <div class="stat"><b data-to="466" data-suffix="+">0</b><span>통과한 자동 테스트 (재실행·CI)</span></div>
          <div class="stat"><b data-to="4">0</b><span>분야 · AI · Web · 자동화 · 게임</span></div>
        </div>
      </div></section>

      <section class="section" style="padding-top:24px"><div class="wrap">
        <div class="section-head">
          <h2 class="h2">Featured</h2>
          <p>문제를 정의하고, AI가 맡을 일과 코드가 지킬 규칙을 나누고, 테스트로 끝낸 대표 프로젝트 다섯 개.</p>
        </div>
        <div class="mosaic">
          ${featured.map((p, i) => (!p.terminal ? `
            <a class="tile ${layout[i] || 'sq'} will-reveal" href="project.html?id=${p.id}" style="${tileVars(p)}">
              <span class="t-no">${p.no} · ${esc(p.category)}</span>
              ${coverImg(p, 't-img')}
              <span class="t-arrow">${ARROW}</span>
              <div class="t-body">
                <h3 class="t-title">${esc(p.title)}</h3>
                <p class="t-sub">${esc(p.tagline)}</p>
              </div>
            </a>` : `
            <a class="tile full will-reveal" href="project.html?id=${p.id}" style="${tileVars(p)}">
              <div class="t-left">
                <span class="t-no">${p.no} · ${esc(p.category)}</span>
                <div class="t-body"><h3 class="t-title">${esc(p.title)}</h3><p class="t-sub">${esc(p.tagline)}</p></div>
              </div>
              <div class="t-term" aria-hidden="true">${p.terminal.lines.map((l) => (l.startsWith('$') ? `<span class="cmd">${esc(l)}</span>` : esc(l))).join('\n')}</div>
              ${p.cover ? `<img class="t-phone" src="${p.cover}" alt="" loading="lazy">` : ''}
              <span class="t-arrow">${ARROW}</span>
            </a>`)).join('')}
        </div>
        ${colorbar()}
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section-head"><h2 class="h2">What I do</h2><p>프로젝트에서 반복해서 보여 준 네 가지 일하는 방식. 각 근거는 상세 페이지에 출처와 함께 있습니다.</p></div>
        <div class="strengths">
          ${[
            ['01', '문제를 규칙으로 바꿉니다', '“불안하다”, “공정해야 한다” 같은 문제를 측정 가능한 규칙으로 옮깁니다.', 'BraVo 불안 최소화 규칙 · Date Buffet 추천률 0.8 기준'],
            ['02', 'AI와 코드의 역할을 나눕니다', 'AI에게는 말을 맡기고, 순위·진행·평가 근거는 코드가 지키게 설계합니다.', 'BraVo 진행 관리 · Date Buffet AI 설명 · 자기소개 LLM'],
            ['03', '검증으로 끝냅니다', '“돌아간다”가 아니라 테스트·시뮬레이션·화면 점검으로 확인하고 기록합니다.', '자동 테스트 466+ 통과 · 공정성 시뮬레이션'],
            ['04', '실제 데이터와 현장을 붙입니다', '재학생 392개 정보, 공공 실거래가, 실제 생활관 정보처럼 현실 데이터로 만듭니다.', '교통대 꿀팁 가이드 · 이음 · 물류 현장 2년'],
          ].map(([n, h, p, proof]) => `<div class="strength will-reveal"><div class="num">${n}</div><h3>${h}</h3><p>${p}</p><div class="proof">${proof}</div></div>`).join('')}
        </div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section-head"><h2 class="h2">Also built</h2><a class="btn" href="projects.html">전체 프로젝트 보기 ${ARROW}</a></div>
        <div class="cards" id="extraCards">${extra.map(cardHTML).join('')}</div>
      </div></section>`;
    motion.headline('#heroTitle .split-line');
    motion.reveal('.hero-side, .stats, .tile, .strength');
    $$('#extraCards .card').forEach((c) => c.classList.add('will-reveal'));
    motion.reveal('#extraCards .card');
    $$('.stat b').forEach((b) => motion.count(b));
  }

  /* ================= COLLECTION ================= */
  function cardHTML(p) {
    const media = p.cover
      ? coverImg(p)
      : `<span class="c-mark">${esc(p.title)}<small>${p.terminal ? '$ terminal' : ''}</small></span>`;
    return `
      <article class="card" data-cat="${esc(p.category)}" data-featured="${p.featured ? 1 : 0}" style="${tileVars(p)}">
        <a class="c-media" href="project.html?id=${p.id}" tabindex="-1" aria-hidden="true">${media}<span class="c-no">${p.no}</span></a>
        <div class="c-body">
          <div class="c-meta">${esc(p.category)} · ${esc(p.type)}</div>
          <h3><a href="project.html?id=${p.id}">${esc(p.title)}</a></h3>
          <p>${esc(p.tagline)}</p>
          <div class="c-tags">${p.stack.slice(0, 4).map((s) => `<span>${esc(s)}</span>`).join('')}</div>
          <div class="c-links">${linkBtns(p)}</div>
        </div>
      </article>`;
  }

  if (page === 'projects') {
    const FILTERS = [
      ['all', '전체', () => true], ['featured', '대표', (p) => p.featured],
      ['ai', 'AI', (p) => /AI/.test(p.category)], ['web', 'Web', (p) => /Web/.test(p.category)],
      ['auto', '자동화·데이터', (p) => /Automation|Data|Algorithm/.test(p.category)], ['game', '게임', (p) => /Game/.test(p.category)],
      ['exam', '실습 과제', (p) => /Exam/.test(p.category)],
    ];
    $('#main').innerHTML = `
      <section class="hero" style="padding-bottom:20px"><div class="wrap">
        <span class="eyebrow">Project collection · ${P.length} projects</span>
        <h1 class="display" id="heroTitle" style="font-size:clamp(52px,9vw,128px)"><span class="split-line">Project</span><span class="split-line"><em>Collection</em></span></h1>
        <p class="lead" style="margin-top:18px">모든 프로젝트를 한곳에. 카드를 누르면 문제 정의부터 결과까지 8단계 상세 페이지로 이동합니다.</p>
      </div></section>
      <section class="section" style="padding-top:10px"><div class="wrap">
        <div class="toolbar" role="toolbar" aria-label="분류">
          ${FILTERS.map(([k, t], i) => `<button class="filter" data-f="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}
          <div class="view-toggle" role="group" aria-label="보기 방식">
            <button data-v="grid" aria-pressed="true">카드</button><button data-v="list" aria-pressed="false">목록</button>
          </div>
        </div>
        <div class="cards" id="cards">${P.map(cardHTML).join('')}</div>
        ${colorbar()}
      </div></section>`;
    motion.headline('#heroTitle .split-line');
    const root = $('#cards');
    const cards = $$('.card', root);
    cards.forEach((c) => { c.style.opacity = 0; });
    motion.list('#cards .card');
    const layout = A && !reduce ? A.createLayout(root, { duration: 600, ease: 'out(3)' }) : null;
    const apply = (fn) => (layout ? layout.update(fn) : fn({ root }));
    $$('.filter').forEach((b) => b.addEventListener('click', () => {
      $$('.filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const test = FILTERS.find((f) => f[0] === b.dataset.f)[2];
      apply(() => cards.forEach((c, i) => { c.classList.toggle('is-hidden', !test(P[i])); c.style.opacity = 1; }));
    }));
    $$('.view-toggle button').forEach((b) => b.addEventListener('click', () => {
      $$('.view-toggle button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      apply(({ root: r }) => (r || root).classList.toggle('list', b.dataset.v === 'list'));
      cards.forEach((c) => { c.style.opacity = 1; });
    }));
  }

  /* ================= DETAIL ================= */
  if (page === 'detail') {
    const id = new URLSearchParams(location.search).get('id');
    const idx = Math.max(0, P.findIndex((p) => p.id === id));
    const p = P[idx];
    document.title = `${p.title} — ${ME.nameEn}`;
    document.documentElement.style.setProperty('--c', p.color);
    document.documentElement.style.setProperty('--k', p.ink);
    const L = p.links || {};
    const stagePc = p.shots.find((s) => s.d === 'pc');
    const stageMo = p.shots.filter((s) => s.d === 'mo').slice(0, 2);
    const term = (t) => `<div class="term"><div class="bar"><i></i><i></i><i></i><span>${esc(t.title)}</span></div><pre>${t.lines.map((l) => (l.startsWith('$') ? `<span class="cmd">${esc(l)}</span>` : esc(l))).join('\n')}</pre></div>`;
    let stage = '';
    if (p.terminal && p.stage) stage = `${p.stage.map((i) => `<img class="mo" src="${p.shots[i].src}" alt="${esc(p.shots[i].cap)}">`).join('')}<div class="term-wrap" style="width:min(640px,64%)">${term(p.terminal)}</div>`;
    else if (p.terminal) stage = `<div class="term-wrap" style="width:min(880px,100%)">${term(p.terminal)}</div>`;
    else if (p.stage) stage = p.stage.map((i) => p.shots[i]).map((s) => `<img class="mo" src="${s.src}" alt="${esc(s.cap)}">`).join('');
    else if (stagePc) stage = `<img class="pc" src="${stagePc.src}" alt="${esc(stagePc.cap)}">${stageMo[0] ? `<img class="mo" src="${stageMo[0].src}" alt="${esc(stageMo[0].cap)}">` : ''}`;
    else stage = stageMo.concat(p.shots.filter((s) => s.d === 'mo').slice(2, 3)).map((s) => `<img class="mo" src="${s.src}" alt="${esc(s.cap)}">`).join('');

    const actions = [];
    if (L.live) actions.push(`<a class="btn solid" href="${L.live}" target="_blank" rel="noopener">실제 서비스 열기 ${ARROW}</a>`);
    else if (L.liveNote) actions.push(`<span class="btn ghost">${esc(L.liveNote)}</span>`);
    if (L.live2) actions.push(`<a class="btn" href="${L.live2}" target="_blank" rel="noopener">v1 사이트 ${ARROW}</a>`);
    if (L.repo) actions.push(L.repoPrivate ? '<span class="btn ghost">GitHub 비공개 저장소</span>' : `<a class="btn" href="${L.repo}" target="_blank" rel="noopener">GitHub ${ARROW}</a>`);
    if (L.repo2) actions.push(`<a class="btn" href="${L.repo2}" target="_blank" rel="noopener">GitHub v1 ${ARROW}</a>`);
    if (L.doc) actions.push(`<a class="btn" href="${L.doc}" target="_blank" rel="noopener">서비스 소개서 ${ARROW}</a>`);

    const S = [
      ['overview', 'Project Overview', '프로젝트 개요'], ['background', 'Background & Problem', '배경과 문제'],
      ['planning', 'Planning & Strategy', '기획과 전략'], ['features', 'Key Features', '핵심 기능'],
      ['development', 'Development', '개발'], ['uiux', 'UI/UX Design', '화면과 경험'],
      ['challenges', 'Challenges & Solutions', '문제 해결'], ['results', 'Results & Next', '결과와 다음'],
    ];
    const kv = (rows) => `<div class="kv">${rows.map(([k, v]) => `<div class="k">${k}</div><div>${list(v)}</div>`).join('')}</div>`;
    const statusCls = (s) => (/^구현/.test(s) && !/확인|데모/.test(s) ? 'ok' : 'part');
    const gallery = (p.shots.length
      ? `<div class="gallery">${p.shots.map((s, i) => `<button class="shot ${s.d}" data-i="${i}"><img src="${s.src}" alt="${esc(s.cap)}" loading="lazy"><span class="cap">${badge(s.from)} ${esc(s.cap)}</span></button>`).join('')}${p.terminal ? `<div style="grid-column:span 4">${term(p.terminal)}</div>` : ''}</div>`
      : (p.terminal ? term(p.terminal) : ''));
    const noteHTML = (p.shotNote || '').replace(/ask\|/g, '') ;
    const askInNote = /ask\|/.test(p.shotNote || '');

    const body = {
      overview: `
        ${kv([
          ['프로젝트명', [p.title]], ['한 줄 소개', [p.oneLiner]], ['제작 목적', p.background.goal],
          ['프로젝트 유형', [p.type]], ['기간', [p.period]], ['참여', [p.team]],
          ['사용 기술', [p.stack.join(' · ')]], ['현재 상태', [p.status]], ['제출 기록', [`sub|${p.submitted}`]],
        ])}`,
      background: kv([['시작한 계기', p.background.trigger], ['기존의 불편함', p.background.pain], ['발견한 문제', p.background.problem], ['목표', p.background.goal]]),
      planning: kv([['기획 과정', p.planning.process], ['타깃 사용자', p.planning.target], ['페르소나', p.planning.persona], ['이용 시나리오', p.planning.scenario], ['기능 선정 이유', p.planning.why]]),
      features: `<div class="feat-grid">${p.features.map((f) => `
        <div class="feat">
          <h3>${esc(f.name)} <span class="status ${statusCls(f.status)}">${esc(f.status)}</span></h3>
          <dl><dt>목적</dt><dd>${esc(f.purpose)}</dd><dt>작동</dt><dd>${T(f.how)}</dd><dt>가치</dt><dd>${f.value && f.value !== '—' ? esc(f.value) : '—'}</dd></dl>
        </div>`).join('')}</div>`,
      development: kv([['사용 기술', p.development.stack], ['개발 환경', p.development.env], ['AI 활용 방식', p.development.ai], ['구현 과정', p.development.process], ['기술적 어려움', p.development.hard], ['해결', p.development.solve]]),
      uiux: `${gallery}<p class="gallery-note">${esc(noteHTML)}${askInNote ? ' ' + badge('ask') : ''}</p>
        <div style="margin-top:22px">${kv([['디자인 방향', p.uiux.direction], ['화면 구성', p.uiux.structure], ['경험 설계', p.uiux.ux], ['개선 방향', p.uiux.improve]])}</div>`,
      challenges: p.challenges.length
        ? `<div class="flow">${p.challenges.map((c) => `
          <div class="ch"><h3>${badge(c.src)} ${esc(c.p)}</h3>
            <ol><li data-k="문제 발견">${esc(c.p)}</li><li data-k="원인 분석">${esc(c.c)}</li><li data-k="해결 방법">${T(c.s)}</li><li data-k="개선 결과">${T(c.r)}</li></ol>
          </div>`).join('')}</div>`
        : '<p style="color:var(--ink-3)">기록된 문제 해결 사례가 없습니다. 진행 중 겪은 문제가 있다면 추가할 수 있습니다. ' + badge('ask') + '</p>',
      results: kv([['현재 구현 수준', p.results.level], ['검증된 결과', p.results.verified], ['향후 개선', p.results.next], ['추가 아이디어', p.results.ideas]]),
    };

    const prev = P[(idx - 1 + P.length) % P.length];
    const next = P[(idx + 1) % P.length];
    $('#main').innerHTML = `
      <section class="d-hero" style="${tileVars(p)}"><div class="wrap">
        <a class="back" href="projects.html">← Project Collection</a>
        <div class="d-no">${p.no} / ${String(P.length).padStart(2, '0')} · ${esc(p.category)}</div>
        <h1 id="dTitle">${esc(p.title)}</h1>
        <p class="d-tag">${esc(p.tagline)}</p>
        <p class="d-one">${esc(p.oneLiner)}</p>
        <div class="d-actions">${actions.join('')}</div>
        <div class="d-stage will-reveal">${stage}</div>
      </div></section>
      <div class="wrap">
        <dl class="facts">
          <div class="fact"><dt>유형</dt><dd>${esc(p.type)}</dd></div>
          <div class="fact"><dt>기간</dt><dd>${esc(p.period)}</dd></div>
          <div class="fact"><dt>참여</dt><dd>${esc(p.team)}</dd></div>
          <div class="fact"><dt>상태</dt><dd>${esc(p.status)}</dd></div>
        </dl>
        ${(() => {
          const st = (window.STORIES || {})[p.id];
          if (!st) return '';
          const rows = [['Why', '왜', st.why], ['What', '무엇을', st.what], ['How', '어떻게', st.how], ['Change', '무엇이 달라졌나', st.change]];
          return `<section class="story will-reveal" aria-label="한눈에 보는 요약" style="${tileVars(p)}">${rows.map(([en, kr, s]) => `
            <div class="st"><span class="st-k"><b>${en}</b>${kr}</span><p${/^확인 필요/.test(s) ? ' class="st-ask"' : ''}>${esc(s)}</p></div>`).join('')}</section>`;
        })()}
        <div class="legend"><b style="color:var(--ink-2)">출처 표시</b>${Object.keys(SRC).map((k) => `<span>${badge(k)} ${SRC_LONG[k]}</span>`).join('')}</div>
        <div class="d-layout" style="${tileVars(p)}">
          <nav class="toc" aria-label="목차">${S.map(([k, en], i) => `<a href="#${k}">${String(i + 1).padStart(2, '0')} ${en}</a>`).join('')}</nav>
          <div>${S.map(([k, en, kr], i) => `
            <section class="block will-reveal" id="${k}">
              <div class="block-head"><span class="n">${String(i + 1).padStart(2, '0')}</span><h2>${en}<small>${kr}</small></h2></div>
              ${body[k]}
            </section>`).join('')}</div>
        </div>
        <div class="next-proj">
          <a href="project.html?id=${prev.id}" style="${tileVars(prev)}"><span>← 이전</span><b>${esc(prev.title)}</b></a>
          <a href="project.html?id=${next.id}" style="${tileVars(next)}"><span>다음 →</span><b>${esc(next.title)}</b></a>
        </div>
      </div>
      <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="스크린샷 크게 보기"><button aria-label="닫기">×</button><div><img alt=""><p></p></div></div>`;

    motion.headline('#dTitle');
    motion.reveal('.d-stage, .block, .story');
    // toc highlight
    const links = $$('.toc a');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    $$('.block').forEach((b) => io.observe(b));
    // lightbox
    const lb = $('#lb');
    const close = () => lb.classList.remove('open');
    $$('.shot').forEach((b) => b.addEventListener('click', () => {
      const s = p.shots[b.dataset.i];
      $('img', lb).src = s.src; $('img', lb).alt = s.cap; $('p', lb).textContent = s.cap;
      lb.classList.add('open'); $('button', lb).focus();
      if (A && !reduce) A.animate($('img', lb), { scale: [0.94, 1], opacity: [0, 1], duration: 360, ease: 'outBack(1.4)' });
    }));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'BUTTON') close(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ================= ABOUT ================= */
  if (page === 'about') {
    const byId = Object.fromEntries(P.map((p) => [p.id, p]));
    const pl = (id) => `<a href="project.html?id=${id}">${esc(byId[id].title)}</a>`;
    $('#main').innerHTML = `
      <section class="wrap"><div class="about-hero">
        <div><span class="eyebrow">About me</span>
          <h1 class="display" id="heroTitle" style="font-size:clamp(56px,10vw,140px);margin-top:16px"><span class="split-line">${esc(ME.name)}</span></h1></div>
        <div class="will-reveal"><p class="lead kr-serif" style="margin:0 0 12px">${esc(ME.headline)}</p><p style="margin:0;color:var(--ink-2)">${esc(ME.intro)}</p></div>
      </div></section>

      <section class="section" style="padding-top:10px"><div class="wrap">
        <div class="section-head"><h2 class="h2">What the projects show</h2><p>프로젝트를 통해 쌓은 역량. 모든 문장은 해당 프로젝트 상세 페이지의 근거로 이어집니다.</p></div>
        <div class="cap-grid">
          ${[
            ['문제 해결 능력', '증상이 아니라 원인을 찾고, 해결 결과를 숫자나 화면으로 확인합니다.', [`${pl('date-buffet')} — 공정성 미달의 원인을 그룹 구성 차이로 밝혀 배포 기준을 정함`, `${pl('bravo')} — 작은 모델의 반복 질문을 “진행은 코드가 관리”로 해결`, `${pl('ieum')} — 발표일에 데모가 낡아 보일 문제를 실제 날짜 기준으로 수정`]],
            ['AI 활용 능력', 'AI에게 맡길 일과 맡기면 안 되는 일을 구분해 설계합니다.', [`${pl('bravo')} — LLM은 문장만, 평가는 코드 규칙 + 근거 대조`, `${pl('date-buffet')} — 계산된 사실만 LLM에 보내고 JSON 스키마로 출력 강제`, `${pl('ai-secretary')} — 건강 정보는 AI로 보내지 않는 경계 설정`, `${pl('self-intro-llm')} — 시스템 프롬프트로 정체성·말투 설계, 한계도 직접 확인`]],
            ['서비스 기획 · UI/UX', '사용자의 감정과 상황에서 출발해 화면 흐름을 정합니다.', [`${pl('bravo')} — 점수·빨간색 없는 화면, 막힘을 돕는 Freeze Mode`, `${pl('ieum')} — 시기 맞춤 홈, 하나의 매칭 흐름, 안전이 기본값`, `${pl('knut-guide')} — 지금 필요한 버스 정보를 홈 맨 위에`]],
            ['바이브코딩 구현', 'AI 코딩 도구에 단계별 지시를 주고, 결과를 테스트로 검수하며 끝까지 배포합니다.', [`${pl('bravo')} — PHASE 0~6 단계 프롬프트로 개발, E2E까지`, '7개 사이트를 GitHub Pages로 배포, 3개 저장소는 Actions로 테스트 후 배포', '재실행·CI로 확인한 자동 테스트 466개 이상 통과']],
            ['데이터 · 운영 감각', '현장의 데이터를 정리하고, 운영 중 생길 문제를 미리 막습니다.', [`${pl('knut-guide')} — 재학생 21명의 392개 정보를 정규화`, `${pl('ieum')} — 공공 실거래가, 실제 생활관·학과 정보 반영`, 'MAERSK 물류창고 운영 2년 — 사람·시스템·협력사를 잇는 문제 해결']],
            ['앞으로의 방향', '물류·운영의 현장 감각과 AI 서비스 기획을 잇는 사람이 되고자 합니다.', ['관심 분야: 글로벌 물류 · 3PL · 풀필먼트 · SCM · 데이터/재고 관리 (프로필 기준)', 'AI가 판단의 근거를 남기는 서비스, 검증 가능한 AI 기능 기획', '<span class="src ask">확인 필요</span> 지원 직무와 목표 문장을 직접 다듬어 주세요']],
          ].map(([h, p, li]) => `<div class="cap will-reveal"><h3>${h}</h3><p>${p}</p><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
        </div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section-head"><h2 class="h2">Background</h2><p>출처: 직접 만든 자기소개 LLM의 프로필 정보. 공개 범위는 본인 확인이 필요합니다. ${badge('ask')}</p></div>
        <div class="timeline">
          ${ME.education.map((e) => `<div class="tl-row will-reveal"><div class="k">학력 · ${esc(e.state)}</div><div><h3>${esc(e.name)}</h3></div></div>`).join('')}
          ${ME.career.map((e) => `<div class="tl-row will-reveal"><div class="k">경력</div><div><h3>${esc(e.name)}</h3><p>${esc(e.desc)}</p></div></div>`).join('')}
          ${ME.pastProjects.map((e) => `<div class="tl-row will-reveal"><div class="k">이전 프로젝트</div><div><h3>${esc(e.name)}</h3><p>${esc(e.desc)}</p></div></div>`).join('')}
          <div class="tl-row will-reveal"><div class="k">기술</div><div><div class="chip-row">${ME.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div></div></div>
        </div>
        ${colorbar()}
      </div></section>`;
    motion.headline('#heroTitle .split-line');
    motion.reveal('.will-reveal');
  }
})();
