// 互動功能：行程簡介、景點彈出頁、天氣預報、地圖、集章、記帳、日文溝通卡

const JOURNAL_KEY = 'kansai_2027_journal_v1';
const BUDGET_KEY = 'kansai_2027_budget_v1';
// 日本氣象廳近 7 日預報，由 Cloudflare Worker 每晚 21:00（台灣時間）更新
const FORECAST_URL = location.hostname.endsWith('github.io') ? 'https://kansai-trip-2027.liu060703.workers.dev/api/forecast' : '/api/forecast';

const tagIcons = { 景點: 'ph-camera', 美食: 'ph-fork-knife', 交通: 'ph-train', 購物: 'ph-shopping-bag', 體驗: 'ph-sparkle', 住宿: 'ph-bed' };

let journal = { visited: {}, favs: {}, notes: {} };
let budget = { rate: 0.21, total: 60000, items: [] };
let activeFilter = '全部';
let forecast = { status: 'loading', cities: {} };
let mapVisible = false;
let dayMap = null;
let mapLayer = null;
let openedSpot = null; // { dIdx, sIdx }
let phraseCategory = '全部';

const $ = id => document.getElementById(id);

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function readStore(key, fallback) {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch (e) { return fallback; }
}

function saveJournal() { localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal)); }
function saveBudget() { localStorage.setItem(BUDGET_KEY, JSON.stringify(budget)); }

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}

const detailOf = spot => spotDetails[spot.id] || {};
const photoOf = spot => spotPhotos[detailOf(spot).photo];
const isVisited = spot => Boolean(journal.visited[spot.id]);
const matchesFilter = spot =>
  activeFilter === '全部' || (activeFilter === '收藏' ? Boolean(journal.favs[spot.id]) : spot.tag === activeFilter);

// 把舊的 9 天存檔搬到 7 天版：保留使用者改過的內容、刪掉的項目與自訂景點。舊存檔不動，留作備份。
function importNineDayTrip() {
  let old;
  try { old = JSON.parse(localStorage.getItem('kansai_2027_app_v2')); } catch (e) { return null; }
  if (!old?.days) return null;

  const trip = JSON.parse(JSON.stringify(defaultItineraryData));
  if (old.selectedAirline) trip.selectedAirline = old.selectedAirline;
  if (old.mainTitle && old.mainTitle !== '京阪神奈 9天8夜 自由行隨身攻略') trip.mainTitle = old.mainTitle;

  const kept = new Set();
  old.days.forEach((d, dIdx) => d.spots.forEach((s, sIdx) => {
    const base = legacySpots[s.title];
    if (!base) {
      const day = trip.days[Math.min(dIdx, trip.days.length - 1)];
      day.spots.push({ ...s, id: `c-${dIdx}-${sIdx}` });
      return;
    }
    kept.add(s.title);
    const target = trip.days.flatMap(x => x.spots).find(x => x.id === base.id);
    if (target) ['desc', 'transit', 'cost'].forEach(k => { if (s[k] !== base[k]) target[k] = s[k]; });
  }));
  const removed = Object.keys(legacySpots).filter(t => !kept.has(t)).map(t => legacySpots[t].id);
  trip.days.forEach(d => { d.spots = d.spots.filter(s => !removed.includes(s.id)); });
  localStorage.setItem('kansai_2027_app_v3', JSON.stringify(trip));
  return trip;
}

// 已存檔的行程若還是舊的回程時間，換成華航冬季班表的時間；使用者自己改過的時間不動
function updateReturnTimes(trip) {
  const newTimes = { 'd7-5': ['16:50 - 20:15', '16:50 - 19:50'], 'd7-6': ['20:35 - 22:50', '20:10 - 22:45'] };
  trip.days.flatMap(d => d.spots).forEach(s => {
    const [before, after] = newTimes[s.id] || [];
    if (before && s.time === before) s.time = after;
  });
}

function initExtras() {
  journal = readStore(JOURNAL_KEY, journal);
  budget = readStore(BUDGET_KEY, budget);
  renderTimeline();
  renderExtras();
  renderPhrases();
  renderBudget();
  renderCoupons();

  ['spot-dialog', 'phrase-dialog', 'coupon-dialog'].forEach(id => {
    const dlg = $(id);
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  });
  $('spot-dialog').addEventListener('close', () => {
    openedSpot = null;
    history.replaceState(null, '', location.pathname + location.search);
  });
  $('spot-dialog').addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft') stepSpot(-1);
    if (e.key === 'ArrowRight') stepSpot(1);
  });

  const linked = location.hash.match(/^#spot=([\w-]+)$/);
  if (linked) openSpotById(linked[1]);
}

function renderExtras() {
  renderOverview();
  renderFilterBar();
  renderStamps();
  renderMap();
}

// ==================== 行程簡介 ====================
// 撐紅傘的舞妓背影（自繪插圖）
const maikoSvg = `
<svg class="gion-art" viewBox="0 0 320 440" aria-hidden="true">
  <circle cx="196" cy="128" r="104" fill="#F1D9A0"/>
  <g stroke="#E2B65B" stroke-width="2"><path d="M36 0v52M286 0v84"/></g>
  <g fill="#B8283F"><rect x="16" y="56" width="40" height="54" rx="17"/><rect x="266" y="88" width="40" height="54" rx="17"/></g>
  <g fill="#E2B65B"><rect x="25" y="51" width="22" height="6"/><rect x="25" y="109" width="22" height="6"/><rect x="275" y="83" width="22" height="6"/><rect x="275" y="141" width="22" height="6"/></g>
  <path d="M176 60L158 300" stroke="#8A5A34" stroke-width="5"/>
  <path d="M112 236c-20 30-34 84-38 204h176c-2-108-14-170-36-204-14-20-26-26-51-26s-39 8-51 26z" fill="#6A4F86"/>
  <path d="M112 236c-26 14-44 52-50 98l40 14 26-70zM214 236c26 16 42 54 46 100l-40 12-24-70z" fill="#7C5F9A"/>
  <g fill="#F3E6EB"><circle cx="92" cy="410" r="7"/><circle cx="110" cy="424" r="5"/><circle cx="224" cy="404" r="7"/><circle cx="236" cy="424" r="5"/><circle cx="80" cy="326" r="5"/><circle cx="243" cy="326" r="5"/></g>
  <path d="M118 262h90l4 44h-98z" fill="#B8283F"/>
  <path d="M140 270h46l8 150h-26l-5-60-5 60h-26z" fill="#E2B65B"/>
  <path d="M146 300l34 22M145 326l37 24M143 354l20 13M168 372l22 14" stroke="#B8283F" stroke-width="4"/>
  <path d="M134 214c4 24 14 34 29 36 15-2 25-12 29-36l-14-10h-30z" fill="#FFFFFF"/>
  <path d="M134 214l29 38 29-38 8 6-37 50-37-50z" fill="#B8283F"/>
  <path d="M150 178h26v28l-13 26-13-26z" fill="#FFF7F3"/>
  <path d="M150 196l7 14 6-10 6 10 7-14v-14h-26z" fill="#1C1020"/>
  <ellipse cx="163" cy="158" rx="37" ry="36" fill="#1C1020"/>
  <ellipse cx="163" cy="128" rx="23" ry="17" fill="#1C1020"/>
  <path d="M138 142c14 9 36 9 50 0" stroke="#B8283F" stroke-width="6" fill="none"/>
  <g fill="#F7D9E1"><circle cx="196" cy="140" r="7"/><circle cx="206" cy="148" r="7"/><circle cx="202" cy="160" r="7"/><circle cx="190" cy="160" r="7"/><circle cx="186" cy="149" r="7"/></g><circle cx="196" cy="151" r="4" fill="#E2B65B"/>
  <path d="M203 166v26M196 168v20M210 162v22" stroke="#F7D9E1" stroke-width="3" stroke-dasharray="4 3"/>
  <path d="M126 134l-18-8" stroke="#E2B65B" stroke-width="3"/><circle cx="106" cy="125" r="5" fill="#B8283F"/>
  <path d="M46 112C66 40 122 8 178 10s112 42 126 112c-20-10-36-10-50 0-16-14-34-16-52-4-18-14-36-14-52-2-18-12-36-12-52 0-16-12-34-12-52-4z" fill="#C93148"/>
  <path d="M178 10C140 30 110 68 98 116M178 10c-16 34-26 70-28 106M178 10c12 34 22 70 24 108M178 10c36 26 64 64 76 112" stroke="#8F1B30" stroke-width="2" fill="none"/>
  <path d="M74 66c60-30 148-30 208 4" stroke="#FFF7F3" stroke-width="7" fill="none" opacity=".9"/>
  <path d="M174 0h8v14h-8z" fill="#1C1020"/>
</svg>`;

const cityRoute = [
  { city: '京都', days: '1/17–1/19', day: 1, text: '清晨的清水寺、嵐山竹林與千本鳥居' },
  { city: '奈良', days: '1/20', day: 4, text: '和鹿打招呼，仰望東大寺大佛' },
  { city: '大阪', days: '1/20–1/23', day: 5, text: '環球影城、天守閣與道頓堀的夜' }
];

function countdownText() {
  const day = 86400000;
  const todayJst = Math.floor((Date.now() + 9 * 3600000) / day);
  const start = Date.UTC(2027, 0, 17) / day;
  if (todayJst < start) return { big: start - todayJst, small: '天後出發' };
  if (todayJst <= start + 6) return { big: todayJst - start + 1, small: '／7 天，旅行中' };
  return { big: 7, small: '天旅程已完成' };
}

function renderOverview() {
  const all = appData.days.flatMap(d => d.spots);
  const done = all.filter(isVisited).length;
  const cd = countdownText();
  $('trip-overview').innerHTML = `
    ${maikoSvg}
    <div class="relative p-5 sm:p-7 md:pr-72">
      <div class="pr-28 md:pr-0">
        <p class="text-sm font-bold text-kin"><span class="text-4xl sm:text-5xl font-serif font-black tabular-nums align-baseline mr-1.5">${cd.big}</span>${cd.small}</p>
        <h2 class="text-2xl sm:text-4xl font-black leading-snug mt-3">冬天的關西，<br>三座城市慢慢走</h2>
      </div>
      <p class="mt-4 text-sm sm:text-base leading-relaxed max-w-[36em]">先在京都住三晚，把古寺與老街留給人少的清晨；途經奈良看鹿，再以大阪為據點玩環球影城、登天守閣、看梅田夜景。最後一天逛完新世界，傍晚搭機回家。</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-5">
        ${cityRoute.map(c => `
          <button onclick="selectSingleDay(${c.day}); $('sec-itinerary').scrollIntoView({ behavior: 'smooth' })" class="text-left rounded-xl bg-[#2B1330]/80 hover:bg-[#2B1330] border border-kin/50 p-3 transition">
            <span class="flex items-baseline justify-between gap-2"><b class="text-base">${c.city}</b><span class="text-xs">${c.days}</span></span>
            <span class="block text-xs leading-relaxed mt-1">${c.text}</span>
          </button>`).join('')}
      </div>
      <button onclick="switchTab('tools')" class="mt-4 min-h-[40px] w-full flex items-center gap-3 text-xs sm:text-sm font-bold">
        <span class="shrink-0">已打卡 ${done} / ${all.length}</span>
        <span class="flex-1 h-2 rounded-full bg-white/30 overflow-hidden"><span class="block h-full bg-kin rounded-full" style="width:${all.length ? done / all.length * 100 : 0}%"></span></span>
        <span class="shrink-0">看集章冊</span>
      </button>
    </div>`;
}

// ==================== 列表小元件 ====================
function thumbHtml(spot) {
  const p = photoOf(spot);
  const box = 'w-24 h-24 sm:w-36 sm:h-28 rounded-xl shrink-0';
  return p
    ? `<img src="${p.thumb}" alt="${esc(p.alt)}" loading="lazy" onerror="this.style.visibility='hidden'" class="${box} object-cover bg-sakura">`
    : `<span class="${box} bg-sakura text-fuji flex items-center justify-center text-3xl"><i class="ph-bold ${tagIcons[spot.tag] || 'ph-map-pin'}"></i></span>`;
}

function dayProgressHtml(dayData) {
  const done = dayData.spots.filter(isVisited).length;
  return `<div class="text-xs font-bold text-plum bg-plum/10 px-2.5 py-1 rounded-xl">打卡 ${done}/${dayData.spots.length}</div>`;
}

function renderFilterBar() {
  const tags = ['全部', '景點', '美食', '體驗', '購物', '交通', '住宿', '收藏'];
  $('filter-bar').innerHTML = tags.map(t => `
    <button onclick="setFilter('${t}')" aria-pressed="${t === activeFilter}" class="min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition ${t === activeFilter ? 'bg-ink text-white border-ink' : 'bg-cardBg text-ink border-slate-200 hover:border-fuji'}">${t}</button>`).join('');
}

function setFilter(tag) {
  activeFilter = tag;
  renderFilterBar();
  renderTimeline();
  renderMap();
}

// ==================== 天氣預報（日本氣象廳，行程當天） ====================
async function fetchForecast() {
  try {
    const res = await fetch(FORECAST_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    forecast = { status: 'ready', ...await res.json() };
  } catch (e) {
    forecast.status = 'error';
  }
  renderTimeline();
  if (openedSpot) renderSpotDialog();
}

// 奈良那天晚上已經在大阪，所以依座標找最近的城市
function forecastCity(dayData, spot) {
  const ll = detailOf(spot).ll;
  if (!ll) return dayData.city;
  const distance = c => Math.hypot(cityMeta[c].lat - ll[0], cityMeta[c].lon - ll[1]);
  return Object.keys(cityMeta).reduce((a, b) => (distance(b) < distance(a) ? b : a));
}

function getForecast(dayData, spot) {
  const d = String(dayData.date).match(/(\d+)\/(\d+)/);
  const ll = detailOf(spot).ll;
  if (!d || (ll && ll[1] < 130)) return null; // 高雄不在日本氣象廳範圍
  const f = forecast.cities[forecastCity(dayData, spot)]?.days[`2027-${d[1].padStart(2, '0')}-${d[2].padStart(2, '0')}`];
  if (!f) return null;
  const temp = [f.min, f.max].filter(x => x != null).join('–');
  return { icon: f.icon, text: [f.label, temp && `${temp}°C`, f.pop != null && `降雨 ${f.pop}%`].filter(Boolean).join('・') };
}

const forecastFallback = () => (forecast.status === 'loading' ? '讀取中' : '無資料');

function forecastHtml(dayData, spot) {
  const f = getForecast(dayData, spot);
  const box = 'inline-flex items-center gap-1 whitespace-nowrap text-[11px] px-2 py-0.5 rounded-md';
  return f
    ? `<span class="${box} font-bold text-sky-900 bg-sky-100"><i class="ph-fill ${f.icon}"></i> 預報：${esc(f.text)}</span>`
    : `<span class="${box} text-slate-600 bg-slate-100"><i class="ph-fill ph-cloud"></i> 預報：${forecastFallback()}</span>`;
}

function forecastTime() {
  if (!forecast.fetchedAt) return '';
  return new Date(forecast.fetchedAt).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
}

// ==================== 景點彈出頁 ====================
function openSpotById(id) {
  appData.days.some((d, dIdx) => {
    const sIdx = d.spots.findIndex(s => s.id === id);
    if (sIdx >= 0) openSpot(dIdx, sIdx);
    return sIdx >= 0;
  });
}

function openSpot(dIdx, sIdx) {
  openedSpot = { dIdx, sIdx };
  renderSpotDialog();
  const dlg = $('spot-dialog');
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('.sheet-scroll').scrollTop = 0;
  history.replaceState(null, '', `#spot=${appData.days[dIdx].spots[sIdx].id}`);
}

function stepSpot(delta) {
  const flat = appData.days.flatMap((d, dIdx) => d.spots.map((s, sIdx) => ({ dIdx, sIdx })));
  const i = flat.findIndex(x => x.dIdx === openedSpot.dIdx && x.sIdx === openedSpot.sIdx);
  const next = flat[i + delta];
  if (next) openSpot(next.dIdx, next.sIdx);
}

function renderSpotDialog() {
  const { dIdx, sIdx } = openedSpot;
  const day = appData.days[dIdx];
  const spot = day.spots[sIdx];
  const info = detailOf(spot);
  const photo = photoOf(spot);
  const isFirst = dIdx === 0 && sIdx === 0;
  const isLast = dIdx === appData.days.length - 1 && sIdx === day.spots.length - 1;
  const fav = Boolean(journal.favs[spot.id]);
  const f = getForecast(day, spot);
  const nav = encodeURIComponent(spot.location || spot.title);
  const facts = [
    ['ph-clock', '建議停留', info.stay],
    ['ph-door-open', '開放時間', info.hours],
    ['ph-ticket', '門票', info.ticket || spot.cost],
    ['ph-path', '下一段交通', spot.transit]
  ].filter(x => x[2]);
  const keepScroll = $('spot-dialog').querySelector('.sheet-scroll')?.scrollTop || 0;

  $('spot-dialog').innerHTML = `
    <div class="sheet-scroll custom-scrollbar">
      <div class="relative">
        ${photo
          ? `<img src="${photo.src}" alt="${esc(photo.alt)}" class="w-full h-60 sm:h-80 object-cover bg-sakura">`
          : `<div class="w-full h-36 bg-sakura text-fuji flex items-center justify-center text-5xl"><i class="ph-bold ${tagIcons[spot.tag] || 'ph-map-pin'}"></i></div>`}
        <button onclick="$('spot-dialog').close()" aria-label="關閉" class="absolute top-3 right-3 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center text-lg"><i class="ph-bold ph-x"></i></button>
      </div>
      ${photo ? `<p class="px-5 sm:px-7 pt-2 text-[11px] text-slate-500">照片：<a class="underline" href="${esc(photo.page)}" target="_blank" rel="noopener">${esc(photo.author)}</a>，${photo.licenseUrl ? `<a class="underline" href="${esc(photo.licenseUrl)}" target="_blank" rel="noopener">${esc(photo.license)}</a>` : esc(photo.license)}，經裁切縮圖</p>` : ''}

      <div class="px-5 sm:px-7 pt-4 pb-6 space-y-5">
        <div>
          <p class="text-xs sm:text-sm text-slate-600">Day ${day.dayNum}　${esc(day.date)}　${esc(spot.time)}</p>
          <h2 id="spot-dialog-title" class="text-xl sm:text-2xl font-black text-ink leading-snug mt-1">${esc(spot.title)}</h2>
        </div>

        <p class="text-sm sm:text-base leading-relaxed text-slate-700">${esc(info.intro || spot.desc || '這個行程還沒有介紹，可以在下方寫下自己的筆記。')}</p>

        <div class="flex items-start gap-3 rounded-xl p-3.5 text-sm ${f ? 'bg-sky-100 text-sky-950' : 'bg-slate-100 text-slate-700'}">
          <i class="ph-fill ${f ? f.icon : 'ph-cloud'} text-2xl shrink-0"></i>
          <div>
            <b>${esc(forecastCity(day, spot))} ${esc(day.date)} 天氣預報：${f ? esc(f.text) : forecastFallback()}</b>
            <p class="text-xs mt-0.5">${forecast.status === 'error' ? '目前讀不到預報，請稍後重新整理。' : `${f ? '' : '出發前 7 天起會自動顯示。'}來源：<a class="underline" href="https://www.jma.go.jp/bosai/forecast/" target="_blank" rel="noopener">日本氣象廳</a>${forecastTime() ? `，${forecastTime()} 更新` : ''}`}</p>
          </div>
        </div>

        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 text-sm border-t border-slate-200">
          ${facts.map(([icon, k, v]) => `
            <div class="flex gap-2.5 py-3 border-b border-slate-200">
              <i class="ph-bold ${icon} text-fuji text-lg shrink-0"></i>
              <div><dt class="text-xs text-slate-500">${k}</dt><dd class="font-bold text-ink mt-0.5">${esc(v)}</dd></div>
            </div>`).join('')}
        </dl>

        ${info.hi ? `<div><h3 class="font-bold text-ink">不要錯過</h3><ul class="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-5 marker:text-beni">${info.hi.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${info.tips ? `<div><h3 class="font-bold text-ink">出發前知道</h3><ul class="mt-2 space-y-1.5 text-sm text-slate-700 list-disc pl-5 marker:text-plum">${info.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}

        ${/^d5-/.test(spot.id) ? `
        <div class="rounded-xl bg-sakura p-4">
          <h3 class="font-bold text-ink">USJ 官方 App</h3>
          <div class="grid grid-cols-2 gap-2 mt-2.5 text-sm font-bold">
            <a href="https://apps.apple.com/app/id532097000" target="_blank" rel="noopener" class="min-h-[46px] rounded-xl bg-ink text-white flex items-center justify-center gap-2"><i class="ph-fill ph-apple-logo text-lg"></i> App Store</a>
            <a href="https://play.google.com/store/apps/details?id=com.universalstudios.japanresort" target="_blank" rel="noopener" class="min-h-[46px] rounded-xl bg-ink text-white flex items-center justify-center gap-2"><i class="ph-fill ph-google-play-logo text-lg"></i> Google Play</a>
          </div>
        </div>` : ''}

        <div>
          <label for="spot-note" class="font-bold text-ink">我的筆記</label>
          <textarea id="spot-note" rows="2" oninput="saveNote(this.value)" placeholder="訂位代碼、想買的東西、當天心得" class="mt-2 w-full bg-oshiroi border border-slate-300 rounded-xl p-3 text-base sm:text-sm text-ink focus:outline-none focus:border-plum">${esc(journal.notes[spot.id] || '')}</textarea>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-sm font-bold">
          <a href="https://www.google.com/maps/search/?api=1&query=${nav}" target="_blank" rel="noopener" class="min-h-[46px] rounded-xl bg-sakura hover:bg-slate-200 text-ink flex items-center justify-center gap-1.5"><i class="ph-bold ph-navigation-arrow"></i> Google 導航</a>
          <button onclick="shareSpot()" class="min-h-[46px] rounded-xl bg-sakura hover:bg-slate-200 text-ink flex items-center justify-center gap-1.5"><i class="ph-bold ph-share-network"></i> 分享景點</button>
        </div>
      </div>
    </div>

    <div class="sheet-actions">
      <button onclick="stepSpot(-1)" ${isFirst ? 'disabled' : ''} aria-label="上一個行程" class="sheet-icon-btn"><i class="ph-bold ph-caret-left"></i></button>
      <button onclick="toggleFav()" aria-pressed="${fav}" aria-label="收藏" class="sheet-icon-btn ${fav ? 'text-beni' : ''}"><i class="${fav ? 'ph-fill' : 'ph-bold'} ph-heart"></i></button>
      <button onclick="toggleVisited()" aria-pressed="${isVisited(spot)}" class="flex-1 min-h-[48px] rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition ${isVisited(spot) ? 'bg-plum/10 text-plum border border-plum' : 'bg-plum hover:bg-[#2A1730] text-white'}"><i class="ph-bold ${isVisited(spot) ? 'ph-check' : 'ph-stamp'}"></i> ${isVisited(spot) ? '已打卡，點此取消' : '打卡蓋章'}</button>
      <button onclick="stepSpot(1)" ${isLast ? 'disabled' : ''} aria-label="下一個行程" class="sheet-icon-btn"><i class="ph-bold ph-caret-right"></i></button>
    </div>`;
  $('spot-dialog').querySelector('.sheet-scroll').scrollTop = keepScroll;
}

const currentSpot = () => appData.days[openedSpot.dIdx].spots[openedSpot.sIdx];

function saveNote(text) {
  const id = currentSpot().id;
  if (text.trim()) journal.notes[id] = text; else delete journal.notes[id];
  saveJournal();
}

function toggleKey(group, message) {
  const id = currentSpot().id;
  const on = !journal[group][id];
  if (on) journal[group][id] = Date.now(); else delete journal[group][id];
  saveJournal();
  renderSpotDialog();
  renderTimeline();
  renderOverview();
  renderStamps();
  if (on) toast(message);
}
const toggleVisited = () => toggleKey('visited', '蓋章完成，已收進集章冊');
const toggleFav = () => toggleKey('favs', '已加入收藏，可用上方篩選查看');

async function shareSpot() {
  const spot = currentSpot();
  const url = `${location.origin}${location.pathname}#spot=${spot.id}`;
  try {
    if (navigator.share) await navigator.share({ title: spot.title, text: spot.desc, url });
    else { await navigator.clipboard.writeText(url); toast('連結已複製'); }
  } catch (e) {
    if (e.name !== 'AbortError') toast('無法分享，請直接複製網址列');
  }
}

// ==================== 互動地圖 ====================
function toggleMap() {
  mapVisible = !mapVisible;
  $('map-panel').classList.toggle('hidden', !mapVisible);
  $('map-toggle').setAttribute('aria-pressed', mapVisible);
  $('map-toggle-text').textContent = mapVisible ? '收起地圖' : '顯示地圖';
  renderMap();
}

function renderMap() {
  if (!mapVisible || !window.L) return;
  if (!dayMap) {
    dayMap = L.map('day-map', { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(dayMap);
    mapLayer = L.layerGroup().addTo(dayMap);
  }
  dayMap.invalidateSize();
  mapLayer.clearLayers();
  const points = [];
  appData.days.forEach((d, dIdx) => {
    if (viewMode === 'single' && activeDayFilter !== dIdx + 1) return;
    const line = [];
    d.spots.forEach((s, sIdx) => {
      const ll = detailOf(s).ll;
      // 高雄離關西太遠，放進來會讓地圖縮到看不清楚
      if (!ll || ll[1] < 130 || !matchesFilter(s)) return;
      line.push(ll);
      points.push(ll);
      const icon = L.divIcon({ className: '', iconSize: [32, 32], html: `<span class="map-pin ${isVisited(s) ? 'done' : ''}">${viewMode === 'single' ? sIdx + 1 : d.dayNum}</span>` });
      L.marker(ll, { icon, title: s.title, alt: s.title }).on('click', () => openSpot(dIdx, sIdx)).addTo(mapLayer);
    });
    L.polyline(line, { color: '#432348', weight: 3, opacity: 0.6, dashArray: '6 8' }).addTo(mapLayer);
  });
  if (points.length) dayMap.fitBounds(points, { padding: [36, 36], maxZoom: 16 });
  else dayMap.setView([34.85, 135.5], 9);
}

// ==================== 集章冊 ====================
function renderStamps() {
  $('stamp-book').innerHTML = Object.keys(cityMeta).map(city => {
    const spots = appData.days.filter(d => d.city === city).flatMap(d => d.spots).filter(s => s.tag !== '交通' && s.tag !== '住宿');
    if (!spots.length) return '';
    const done = spots.filter(isVisited).length;
    return `
      <div>
        <div class="flex items-baseline justify-between border-b border-slate-200 pb-2">
          <h3 class="font-bold text-ink">${city}</h3><span class="text-xs text-slate-600">${done === spots.length ? '全部收集完成' : `${done} / ${spots.length}`}</span>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mt-3">
          ${spots.map((s, i) => {
            const p = photoOf(s);
            const on = isVisited(s);
            const when = on ? new Date(journal.visited[s.id]) : null;
            return `
              <button onclick="openSpotById('${esc(s.id)}')" class="text-center group" aria-label="${esc(s.title)}${on ? '，已打卡' : ''}">
                <span class="stamp ${on ? 'on' : ''}" style="--tilt:${(i % 3 - 1) * 5}deg">
                  ${on && p ? `<img src="${p.thumb}" alt="" loading="lazy">` : `<i class="ph-bold ${tagIcons[s.tag] || 'ph-map-pin'}"></i>`}
                </span>
                <span class="block text-xs leading-snug mt-2 ${on ? 'font-bold text-ink' : 'text-slate-600'}">${esc(s.title.split(/ ➔ | & | \(/)[0])}</span>
                ${when ? `<span class="block text-[11px] text-plum">${when.getMonth() + 1}/${when.getDate()} 打卡</span>` : ''}
              </button>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');
}

// ==================== 記帳與換算 ====================
const expenseTypes = ['餐飲', '交通', '門票', '購物', '住宿', '其他'];
const yen = n => `¥${Math.round(n).toLocaleString()}`;
const twd = n => `NT$${Math.round(n * budget.rate).toLocaleString()}`;

function renderBudget() {
  const field = 'min-h-[44px] w-full bg-oshiroi border border-slate-300 rounded-xl px-3 text-base sm:text-sm text-ink focus:outline-none focus:border-plum';
  $('budget-panel').innerHTML = `
    <div class="grid grid-cols-2 gap-3 text-sm">
      <label class="font-bold">匯率（1 日圓＝台幣）<input type="number" inputmode="decimal" step="0.001" min="0" value="${budget.rate}" oninput="setBudget('rate', this.value)" class="${field} mt-1 font-normal"></label>
      <label class="font-bold">旅費預算（日圓）<input type="number" inputmode="numeric" min="0" step="1000" value="${budget.total}" oninput="setBudget('total', this.value)" class="${field} mt-1 font-normal"></label>
    </div>
    <div id="budget-summary" class="mt-5"></div>
    <form onsubmit="addExpense(event)" class="grid grid-cols-2 sm:grid-cols-[1fr_8rem_7rem_auto] gap-2.5 mt-5">
      <input id="exp-name" required maxlength="40" aria-label="花費項目" placeholder="花費項目" class="${field} col-span-2 sm:col-span-1">
      <input id="exp-yen" required type="number" inputmode="numeric" min="1" aria-label="日圓金額" placeholder="日圓" oninput="$('exp-hint').textContent = this.value ? '約 ' + twd(this.value) : ''" class="${field}">
      <select id="exp-type" aria-label="花費類別" class="${field}">${expenseTypes.map(t => `<option>${t}</option>`).join('')}</select>
      <button class="col-span-2 sm:col-span-1 min-h-[44px] px-5 rounded-xl bg-plum hover:bg-[#2A1730] text-white font-bold text-sm">記一筆</button>
    </form>
    <p id="exp-hint" class="text-sm text-slate-600 mt-2 h-5"></p>
    <ul id="expense-list" class="divide-y divide-slate-200 text-sm"></ul>`;
  renderBudgetResult();
}

function setBudget(key, value) {
  budget[key] = Math.max(0, Number(value) || 0);
  saveBudget();
  renderBudgetResult();
}

function addExpense(e) {
  e.preventDefault();
  budget.items.unshift({ id: Date.now(), name: $('exp-name').value.trim(), yen: Number($('exp-yen').value), type: $('exp-type').value });
  saveBudget();
  e.target.reset();
  $('exp-hint').textContent = '';
  renderBudgetResult();
}

function removeExpense(id) {
  budget.items = budget.items.filter(x => x.id !== id);
  saveBudget();
  renderBudgetResult();
}

function renderBudgetResult() {
  const spent = budget.items.reduce((a, x) => a + x.yen, 0);
  const left = budget.total - spent;
  const pct = budget.total ? Math.min(100, spent / budget.total * 100) : 0;
  const byType = expenseTypes.map(t => [t, budget.items.filter(x => x.type === t).reduce((a, x) => a + x.yen, 0)]).filter(x => x[1]);
  $('budget-summary').innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-2">
      <p class="text-sm text-slate-600">已花 <b class="text-2xl text-ink tabular-nums">${yen(spent)}</b>　約 ${twd(spent)}</p>
      <p class="text-sm font-bold ${left < 0 ? 'text-red-700' : 'text-plum'}">${left < 0 ? '超出' : '還有'} ${yen(Math.abs(left))}</p>
    </div>
    <div class="h-3 rounded-full bg-sakura overflow-hidden mt-2"><div class="h-full rounded-full ${left < 0 ? 'bg-red-700' : 'bg-plum'}" style="width:${pct}%"></div></div>
    ${byType.length ? `<p class="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-600">${byType.map(([t, n]) => `<span>${t} <b class="text-ink">${yen(n)}</b></span>`).join('')}</p>` : ''}`;
  $('expense-list').innerHTML = budget.items.length
    ? budget.items.map(x => `
      <li class="flex items-center gap-3 py-2">
        <span class="text-xs text-slate-600 w-8 shrink-0">${esc(x.type)}</span><span class="flex-1 min-w-0 truncate">${esc(x.name)}</span>
        <span class="text-right"><b class="tabular-nums">${yen(x.yen)}</b><span class="block text-xs text-slate-500">${twd(x.yen)}</span></span>
        <button onclick="removeExpense(${Number(x.id)})" aria-label="刪除 ${esc(x.name)}" class="w-10 h-10 rounded-lg text-slate-500 hover:bg-sakura hover:text-red-700"><i class="ph-bold ph-trash"></i></button>
      </li>`).join('')
    : '<li class="py-4 text-slate-500">還沒有紀錄，輸入金額就會換算成台幣。</li>';
}

// ==================== 日文溝通卡 ====================
const phrases = [
  ['餐廳', '我們有兩位', '二人です', 'futari desu'],
  ['餐廳', '有中文菜單嗎？', '中国語のメニューはありますか？', 'chūgokugo no menyū wa arimasu ka'],
  ['餐廳', '請給我這個', 'これをお願いします', 'kore o onegai shimasu'],
  ['餐廳', '麻煩結帳', 'お会計をお願いします', 'okaikei o onegai shimasu'],
  ['餐廳', '我對蝦蟹過敏', 'エビとカニのアレルギーがあります', 'ebi to kani no arerugī ga arimasu'],
  ['購物', '可以免稅嗎？', '免税できますか？', 'menzei dekimasu ka'],
  ['購物', '可以試穿嗎？', '試着してもいいですか？', 'shichaku shite mo ii desu ka'],
  ['購物', '可以刷卡嗎？', 'カードは使えますか？', 'kādo wa tsukaemasu ka'],
  ['交通', '這班車有到這裡嗎？', 'この電車はここに行きますか？', 'kono densha wa koko ni ikimasu ka'],
  ['交通', '置物櫃在哪裡？', 'コインロッカーはどこですか？', 'koin rokkā wa doko desu ka'],
  ['交通', '洗手間在哪裡？', 'お手洗いはどこですか？', 'otearai wa doko desu ka'],
  ['住宿', '可以寄放行李嗎？', '荷物を預かってもらえますか？', 'nimotsu o azukatte moraemasu ka'],
  ['求助', '可以幫我們拍照嗎？', '写真を撮ってもらえますか？', 'shashin o totte moraemasu ka'],
  ['求助', '身體不舒服', '体の具合が悪いです', 'karada no guai ga warui desu'],
  ['求助', '護照不見了', 'パスポートをなくしました', 'pasupōto o nakushimashita']
];

function renderPhrases() {
  $('phrase-filter').innerHTML = ['全部', ...new Set(phrases.map(p => p[0]))].map(c => `
    <button onclick="phraseCategory='${c}'; renderPhrases()" aria-pressed="${c === phraseCategory}" class="min-h-[40px] px-3.5 rounded-xl text-xs font-bold shrink-0 border ${c === phraseCategory ? 'bg-ink text-white border-ink' : 'bg-oshiroi text-ink border-slate-200'}">${c}</button>`).join('');
  $('phrase-grid').innerHTML = phrases.map((p, i) => phraseCategory !== '全部' && p[0] !== phraseCategory ? '' : `
    <div class="flex items-stretch bg-oshiroi border border-slate-200 rounded-xl overflow-hidden">
      <button onclick="showPhrase(${i})" class="flex-1 min-w-0 text-left p-3.5 hover:bg-sakura"><span class="block text-xs text-slate-600">${p[1]}</span><span lang="ja" class="block font-bold text-ink mt-1">${p[2]}</span></button>
      <button onclick="speak(${i})" aria-label="播放：${p[1]}" class="w-12 shrink-0 text-xl text-plum hover:bg-sakura border-l border-slate-200"><i class="ph-bold ph-speaker-high"></i></button>
    </div>`).join('');
}

function showPhrase(i) {
  const p = phrases[i];
  $('phrase-dialog').innerHTML = `
    <div class="p-7 text-center">
      <p lang="ja" class="text-3xl sm:text-4xl font-black leading-snug text-balance">${p[2]}</p>
      <p class="text-sm text-slate-600 mt-4">${p[3]}</p><p class="font-bold mt-1">${p[1]}</p>
      <div class="grid grid-cols-2 gap-2.5 mt-7 font-bold text-sm">
        <button onclick="$('phrase-dialog').close()" class="min-h-[46px] rounded-xl bg-sakura hover:bg-slate-200">關閉</button>
        <button onclick="speak(${i})" class="min-h-[46px] rounded-xl bg-plum hover:bg-[#2A1730] text-white"><i class="ph-bold ph-speaker-high"></i> 播放發音</button>
      </div>
    </div>`;
  $('phrase-dialog').showModal();
}

function speak(i) {
  if (!window.speechSynthesis) { toast('這個瀏覽器不支援發音'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(phrases[i][2]);
  u.lang = 'ja-JP';
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

// ==================== 優惠條碼 ====================
// 條碼直接取自發行頁，不自行重製；需要即時條碼的店家改為開啟該頁。內容於 2026-12 查證。
const COUPON_KEY = 'kansai_2027_coupons_v1';
const coupons = [
  { id: 'bic', name: 'Bic Camera', kind: '電器、藥妝、清酒', off: '7%', color: 'bg-beni', until: '2027/4/30',
    deals: ['相機、手錶、家電、玩具 7%', '藥品、化妝品、食品、日用品 5%', '日本清酒 3%'],
    rules: ['折扣後滿 ¥5,000 才能用', '遊戲主機、Apple、DJI 等商品不適用', '酒類要分開結帳'],
    image: 'https://rimage.gnst.jp/livejapan.com/public/operation/coupon/assets/image/summary-biccamera-coupon-zh-tw.png?20261027',
    link: 'https://livejapan.com/public/operation/coupon/biccamera/zh-tw.html' },
  { id: 'donki', name: '唐吉訶德', kind: '零食、藥妝、雜貨', off: '7%', color: 'bg-fuji', until: '以條碼頁顯示為準',
    deals: ['含稅滿 ¥11,000 折 5%', '含稅滿 ¥33,000 折 7%'],
    rules: ['條碼必須連網即時顯示，截圖無效', '酒類、香菸、遊戲主機不適用', '結帳開始前先出示'],
    live: true, link: 'https://japanportal.donki-global.com/coupon/?ptcd=0099000503' },
  { id: 'matsukiyo', name: '松本清 / COCOKARA', kind: '藥妝', off: '7%', color: 'bg-plum', until: '2027/3/31',
    deals: ['滿 ¥10,000 折 3%', '滿 ¥30,000 折 5%', '滿 ¥50,000 折 7%'],
    rules: ['三種金額各有一組條碼，請出示對應的那組', '不能和其他優惠券併用', '部分店鋪與商品不適用'],
    link: 'https://www.funliday.com/hk/coupons/japan/matsumotokiyoshi-17off' },
  { id: 'daimaru', name: '大丸百貨', kind: '心齋橋、梅田', off: '5%', color: 'bg-amber-800', until: '2027/8/31',
    deals: ['單次含稅滿 ¥3,000 折 5%'],
    rules: ['食品、國際精品、鐘錶與特價品不適用', '每店每人每天限用一次'],
    link: 'https://fun-japan.jp/tw/light-coupons/35' },
  { id: 'hankyu', name: '阪急阪神百貨', kind: '梅田', off: '5%', color: 'bg-amber-800', until: '領取後 7 天',
    deals: ['單件未稅滿 ¥1,000 折 5%'],
    rules: ['先在網頁登記，再到店內櫃台出示護照領取', '食品、餐廳與特價品不適用'],
    link: 'https://livejapan.com/public/operation/coupon/hankyuhanshindepartmentstore/zh-tw.html' }
];
let savedBarcodes = {};

function renderCoupons() {
  savedBarcodes = readStore(COUPON_KEY, {});
  $('coupon-grid').innerHTML = coupons.map((c, i) => `
    <button onclick="openCoupon(${i})" class="relative flex text-left bg-oshiroi border border-slate-300 rounded-2xl overflow-hidden hover:border-beni transition">
      <span class="w-24 ${c.color} text-white flex flex-col items-center justify-center p-2 shrink-0"><span class="text-xs">最高折</span><span class="text-2xl font-black">${c.off}</span></span>
      <span class="p-4 flex-1 border-l-2 border-dashed border-slate-300">
        <span class="block font-serif font-bold text-ink text-base">${c.name}</span>
        <span class="block text-xs text-slate-600 mt-0.5">${c.kind}</span>
        <span class="inline-flex items-center gap-1.5 text-sm font-bold text-beni mt-2"><i class="ph-bold ph-barcode text-lg"></i> 顯示條碼</span>
      </span>
    </button>`).join('');
}

function openCoupon(i) {
  const c = coupons[i];
  const mine = savedBarcodes[c.id];
  const image = mine || c.image;
  $('coupon-dialog').innerHTML = `
    <div class="sheet-scroll custom-scrollbar p-5 sm:p-7 space-y-5">
      <div class="flex items-start justify-between gap-3">
        <div><h2 id="coupon-dialog-title" class="text-xl sm:text-2xl font-black">${c.name}</h2><p class="text-sm text-slate-600 mt-1">有效期限：${c.until}</p></div>
        <button onclick="$('coupon-dialog').close()" aria-label="關閉" class="w-11 h-11 shrink-0 rounded-full bg-sakura text-lg"><i class="ph-bold ph-x"></i></button>
      </div>
      ${image ? `<img src="${esc(image)}" alt="${c.name} 優惠條碼" class="w-full rounded-xl border border-slate-200 bg-white" onerror="this.nextElementSibling.classList.remove('hidden'); this.remove()"><p class="hidden rounded-xl bg-amber-50 text-amber-950 p-4 text-sm">條碼圖片讀取失敗，請用下方按鈕開啟條碼頁。</p>` : `
      <div class="rounded-xl bg-sakura p-5 text-center">
        <i class="ph-bold ph-barcode text-5xl text-plum"></i>
        <p class="text-sm mt-1">${c.live ? '這家店只接受即時條碼，結帳前請連上網路再開啟。' : '開啟條碼頁領取後，把截圖存進來，結帳時就能直接在這裡出示。'}</p>
      </div>`}
      <a href="${c.link}" target="_blank" rel="noopener" class="min-h-[48px] rounded-xl bg-beni hover:bg-[#971F31] text-white font-bold flex items-center justify-center gap-2"><i class="ph-bold ph-arrow-square-out"></i> ${c.live ? '開啟即時條碼' : '開啟條碼頁'}</a>
      ${c.live || c.image ? '' : `<label class="min-h-[48px] rounded-xl bg-sakura font-bold flex items-center justify-center gap-2 cursor-pointer"><i class="ph-bold ph-image"></i> ${mine ? '更換條碼截圖' : '存入條碼截圖'}<input type="file" accept="image/*" class="sr-only" onchange="saveBarcode(${i}, this.files[0])"></label>`}
      <div class="grid sm:grid-cols-2 gap-5 text-sm">
        <div><h3 class="font-bold">折扣</h3><ul class="mt-1.5 space-y-1 list-disc pl-5 marker:text-beni">${c.deals.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div><h3 class="font-bold">使用條件</h3><ul class="mt-1.5 space-y-1 list-disc pl-5 marker:text-beni">${c.rules.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      <p class="text-xs text-slate-600">消費稅另外辦理：先付含稅價，回程在機場退稅。</p>
    </div>`;
  if (!$('coupon-dialog').open) $('coupon-dialog').showModal();
}

async function saveBarcode(i, file) {
  if (!file) return;
  try {
    // 縮到長邊 1400px，避免超過瀏覽器儲存上限
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const cv = Object.assign(document.createElement('canvas'), { width: bmp.width * k, height: bmp.height * k });
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    savedBarcodes[coupons[i].id] = cv.toDataURL('image/jpeg', 0.85);
    localStorage.setItem(COUPON_KEY, JSON.stringify(savedBarcodes));
    openCoupon(i);
    toast('條碼截圖已存在這台裝置');
  } catch (e) {
    toast('這張圖片無法儲存，請換一張試試');
  }
}
