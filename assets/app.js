'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const fa = new Intl.NumberFormat('fa-IR');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let poems = [], current = null, busy = false, onlySaved = false, visibleCount = 12;
  let saved = new Set();
  try {
    const parsed = JSON.parse(localStorage.getItem('hafez-saved') || '[]');
    if (Array.isArray(parsed)) saved = new Set(parsed.filter(id => Number.isInteger(id) && id >= 1 && id <= 495));
  } catch { /* The site also works when storage is disabled. */ }
  const say = message => { $('status').textContent = message; };
  const normalize = value => String(value).normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0670\u0640\u200C\u200D]/g, '').replace(/[۰-۹]/g, n => '۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace(/[٠-٩]/g, n => '٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/\s+/g, ' ').trim();
  const enableDraw = enabled => {
    ['draw', 'draw-empty', 'draw-again'].forEach(id => { $(id).disabled = !enabled; });
    $('draw').textContent = busy ? 'دیوان را باز می‌کنیم…' : 'فالم را بگیر';
  };
  const scrollToFortune = () => $('fortune').scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
  function updateSave() {
    const selected = current && saved.has(current.id);
    $('save').textContent = selected ? '♥' : '♡';
    $('save').setAttribute('aria-pressed', String(Boolean(selected)));
    $('save').setAttribute('aria-label', selected ? 'برداشتن نشان این غزل' : 'ذخیرهٔ این غزل');
    $('saved-count').textContent = fa.format(saved.size);
  }
  function showPoem(poem, { scroll = true, updateUrl = true } = {}) {
    current = poem;
    $('empty-state').hidden = true;
    $('result').hidden = false;
    $('poem-number').textContent = `غزل شمارهٔ ${fa.format(poem.id)}`;
    $('poem-title').textContent = `غزل شمارهٔ ${fa.format(poem.id)} از دیوان حافظ`;
    $('attribution').hidden = !poem.multipleAttribution;
    const lines = document.createDocumentFragment();
    for (let i = 0; i < poem.lines.length; i += 2) {
      const couplet = document.createElement('div'); couplet.className = 'couplet';
      for (const line of poem.lines.slice(i, i + 2)) { const span = document.createElement('span'); span.textContent = line; couplet.appendChild(span); }
      lines.appendChild(couplet);
    }
    $('couplet-count').textContent = `${fa.format(poem.coupletCount)} بیت`;
    $('poem-lines').replaceChildren(lines);
    $('source-link').href = poem.source;
    $('fortune-meta').textContent = 'از غزلیات حافظ در گنجور';
    if (updateUrl) {
      try { history.replaceState(null, '', `#g${poem.id}`); } catch { /* A sandbox may disallow history updates. */ }
    }
    $('result').classList.remove('result-reveal');
    requestAnimationFrame(() => { $('result').classList.add('result-reveal'); });
    updateSave();
    say(`غزل شمارهٔ ${fa.format(poem.id)} گشوده شد.`);
    if (scroll) scrollToFortune();
  }
  async function draw() {
    if (busy || !poems.length) return;
    busy = true; enableDraw(false); say('دیوان را باز می‌کنیم…');
    $('fortune-card').setAttribute('aria-busy', 'true');
    $('fortune-card').classList.add('is-opening');
    if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 450));
    // Uniform selection among all entries except the immediately preceding poem.
    const available = current ? poems.filter(p => p.id !== current.id) : poems;
    const selected = available[Math.floor(Math.random() * available.length)];
    showPoem(selected);
    busy = false; enableDraw(true);
    $('fortune-card').classList.remove('is-opening');
    $('fortune-card').setAttribute('aria-busy', 'false');
  }
  function renderCollection() {
    const query = normalize($('search').value);
    const filtered = poems.filter(p => (!onlySaved || saved.has(p.id)) && (!query || normalize(p.lines.join(' ')).includes(query) || normalize(p.id) === query));
    $('all-poems').classList.toggle('active', !onlySaved);
    $('saved-poems').classList.toggle('active', onlySaved);
    $('all-poems').setAttribute('aria-pressed', String(!onlySaved));
    $('saved-poems').setAttribute('aria-pressed', String(onlySaved));
    $('search-meta').textContent = `${fa.format(filtered.length)} غزل${query ? ' در نتیجهٔ جستجو' : onlySaved ? ' نشان‌شده' : ' در این دفتر'}`;
    const fragment = document.createDocumentFragment();
    for (const poem of filtered.slice(0, visibleCount)) {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'poem-preview';
      card.setAttribute('aria-label', `خواندن غزل ${fa.format(poem.id)}: ${poem.lines[0]}`);
      const meta = document.createElement('span'); meta.className = 'preview-meta';
      const number = document.createElement('span'); number.textContent = `غزل ${fa.format(poem.id)}`;
      const marker = document.createElement('span'); marker.textContent = saved.has(poem.id) ? 'نشان‌شده ♡' : '✧';
      meta.append(number, marker); card.append(meta);
      for (const line of poem.lines.slice(0, 2)) { const span = document.createElement('span'); span.className = 'preview-line'; span.textContent = line; card.append(span); }
      const bottom = document.createElement('span'); bottom.className = 'preview-bottom'; bottom.textContent = poem.multipleAttribution ? 'خواندن غزل · منتسب به چند شاعر' : `خواندن غزل کامل · ${fa.format(poem.coupletCount)} بیت`; card.append(bottom);
      card.addEventListener('click', () => showPoem(poem)); fragment.append(card);
    }
    if (!filtered.length) { const empty = document.createElement('p'); empty.className = 'no-results'; empty.textContent = onlySaved && !query ? 'هنوز غزلی نشان نکرده‌ای. کنار فال، نشانِ قلب را بزن.' : 'غزلی با این جستجو پیدا نشد. یک واژهٔ دیگر را امتحان کن.'; fragment.append(empty); }
    $('poem-grid').replaceChildren(fragment);
    $('load-more').hidden = filtered.length <= visibleCount;
  }
  function openHash(scroll = true) {
    const match = /^#g([1-9]\d{0,2})$/.exec(location.hash);
    if (!match) return;
    const poem = poems.find(p => p.id === Number(match[1]));
    if (poem) showPoem(poem, { scroll, updateUrl: false });
    else say('این شماره در دفتر غزل‌ها نیست. می‌توانی فال تازه‌ای بگیری.');
  }
  async function copyText(text, success) {
    try { await navigator.clipboard.writeText(text); say(success); return true; }
    catch { say('مرورگر اجازهٔ کپی نداد. می‌توانی متن شعر یا نشانی صفحه را دستی کپی کنی.'); return false; }
  }
  ['draw', 'draw-empty', 'draw-again'].forEach(id => $(id).addEventListener('click', draw));
  $('save').addEventListener('click', () => {
    if (!current) return;
    const wasSaved = saved.has(current.id);
    wasSaved ? saved.delete(current.id) : saved.add(current.id);
    let persisted = true;
    try { localStorage.setItem('hafez-saved', JSON.stringify([...saved])); } catch { persisted = false; }
    updateSave(); renderCollection();
    say(persisted ? (wasSaved ? 'نشانِ غزل برداشته شد.' : 'غزل در همین مرورگر نشان شد.') : 'حافظهٔ مرورگر در دسترس نیست؛ نشان فقط تا بستن صفحه نگه داشته می‌شود.');
  });
  $('copy').addEventListener('click', () => {
    if (!current) return;
    copyText(`${current.lines.join('\n')}\n\nاز غزلیات حافظ در گنجور — شمارهٔ ${fa.format(current.id)}${current.multipleAttribution ? '\nگنجور: منتسب به چند شاعر' : ''}\n${current.source}\n\nحافظ\n${shareUrl()}`, 'متن شعر و منبعش کپی شد.');
  });
  function shareUrl() { const url = new URL(location.href); url.hash = `g${current.id}`; return url.href; }
  $('share').addEventListener('click', async () => {
    if (!current) return;
    const url = shareUrl();
    if (navigator.share) {
      try { await navigator.share({ title: 'حافظ', text: current.lines.join('\n'), url }); say('فال به اشتراک گذاشته شد.'); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await copyText(url, 'پیوندِ همین غزل کپی شد؛ می‌توانی برای کسی بفرستی.');
  });
  $('search').addEventListener('input', () => { visibleCount = 12; renderCollection(); });
  $('all-poems').addEventListener('click', () => { onlySaved = false; visibleCount = 12; renderCollection(); });
  $('saved-poems').addEventListener('click', () => { onlySaved = true; visibleCount = 12; renderCollection(); });
  $('load-more').addEventListener('click', () => { visibleCount += 12; renderCollection(); });
  window.addEventListener('hashchange', () => openHash());
  async function init() {
    try {
      const response = await fetch('assets/poems.json?v=2');
      if (!response.ok) throw new Error('Poetry request failed');
      const source = await response.json();
      if (!Array.isArray(source.poems) || source.poems.length !== 495 || source.poems.some(p => p.lines.length < 8 || p.lines.length % 2 !== 0)) throw new Error('Incomplete collection');
      poems = source.poems;
      enableDraw(true); updateSave(); renderCollection(); openHash();
    } catch (error) {
      say('دفتر شعرها باز نشد. اتصال اینترنت را بررسی کن و صفحه را دوباره باز کن.');
      $('draw').textContent = 'بارگذاری نشد؛ صفحه را تازه کن';
      $('search-meta').textContent = 'در دریافت متن غزل‌ها مشکلی پیش آمد.';
      console.error('Unable to load the poetry collection:', error);
    }
  }
  init();
})();
