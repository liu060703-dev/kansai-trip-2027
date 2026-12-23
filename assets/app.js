// --- 城市氣象座標與護照印章配色 ---
const cityMeta = {
  '京都': { lat: 35.0116, lon: 135.7681, en: 'KYOTO', stampClass: 'text-plum border-plum bg-plum/5' },
  '大阪': { lat: 34.6937, lon: 135.5023, en: 'OSAKA', stampClass: 'text-beni border-beni bg-beni/5' },
  '奈良': { lat: 34.6851, lon: 135.8048, en: 'NARA', stampClass: 'text-amber-800 border-amber-700 bg-amber-50' }
};

// --- 狀態管理 ---
let appData = null;
let activeDayFilter = 1;
let packingState = {};
let pendingConfirmAction = null;

window.addEventListener('DOMContentLoaded', () => {
  loadAppData();
  renderAll();
  initExtras();
  fetchForecast();
});

function loadAppData() {
  const saved = localStorage.getItem('kansai_2027_app_v3');
  if (saved) {
    try { appData = JSON.parse(saved); } catch (e) { appData = JSON.parse(JSON.stringify(defaultItineraryData)); }
  } else {
    appData = importNineDayTrip() || JSON.parse(JSON.stringify(defaultItineraryData));
  }
  updateSavedTrip(appData);
  // 沒改過標題的舊存檔換成新標題
  if (appData.mainTitle === '京阪奈 7天6夜 自由行隨身攻略') appData.mainTitle = defaultItineraryData.mainTitle;

  const savedPacking = localStorage.getItem('kansai_2027_packing_v2');
  if (savedPacking) {
    try { packingState = JSON.parse(savedPacking); } catch (e) { initDefaultPackingState(); }
  } else {
    initDefaultPackingState();
  }
}

function saveAppData() {
  localStorage.setItem('kansai_2027_app_v3', JSON.stringify(appData));
  renderMainTitle();
  renderBoardingPass();
  renderTimeline();
  renderExtras();
}

function saveMainTitle(newTitle) {
  if (newTitle && newTitle.trim()) {
    appData.mainTitle = newTitle.trim();
    saveAppData();
  }
}

// --- 自訂確認對話框 ---
function showConfirmDialog(msg, onConfirm) {
  document.getElementById('confirm-modal-msg').innerText = msg;
  pendingConfirmAction = onConfirm;
  document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
  document.getElementById('confirm-modal').classList.add('hidden');
  pendingConfirmAction = null;
}

document.getElementById('confirm-modal-btn').addEventListener('click', () => {
  if (pendingConfirmAction) pendingConfirmAction();
  closeConfirmModal();
});

function resetItineraryConfirmed() {
  appData = JSON.parse(JSON.stringify(defaultItineraryData));
  activeDayFilter = 1;
  saveAppData();
  renderAll();
}

function renderAll() {
  renderMainTitle();
  renderBoardingPass();
  renderDayTabsHeader();
  renderTimeline();
  renderPackingList();
  renderExtras();
}

function renderMainTitle() {
  const el = document.getElementById('app-main-title');
  if (el && appData.mainTitle) el.innerText = appData.mainTitle;
}

// --- 航班字卡 ---
// 由班號前兩碼對應航空公司圖標
const airlineNames = { IT: '台灣虎航', CI: '中華航空', BR: '長榮航空' };
function flightLine(info) {
  const code = info.slice(0, 2);
  return `<img src="assets/airlines/${code.toLowerCase()}.svg" alt="${airlineNames[code]}" title="${airlineNames[code]}" class="w-9 min-[360px]:w-12 h-6 object-contain shrink-0"><span class="whitespace-nowrap">${info}</span>`;
}

function renderBoardingPass() {
  const key = appData.selectedAirline || 'COMBO';
  const cfg = flightConfigs[key] || flightConfigs.COMBO;
  document.getElementById('bp-dep-info').innerHTML = flightLine(cfg.depInfo);
  document.getElementById('bp-ret-info').innerHTML = flightLine(cfg.retInfo);
}

// --- 分頁切換 (同時連動手機底部導覽列與電腦頂部導覽列) ---
function switchTab(tabId) {
  // 電腦版頁籤樣式
  document.querySelectorAll('.desktop-tab-btn').forEach(btn => {
    btn.classList.remove('border-beni', 'text-white', 'font-bold');
    btn.classList.add('border-transparent', 'text-white/70');
  });
  const dBtn = document.getElementById(`tab-desktop-${tabId}`);
  if (dBtn) {
    dBtn.classList.add('border-beni', 'text-white', 'font-bold');
    dBtn.classList.remove('border-transparent', 'text-white/70');
  }

  // 手機版底部導覽列樣式
  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    btn.classList.remove('text-beni', 'font-bold');
    btn.classList.add('text-slate-500', 'font-medium');
    const icon = btn.querySelector('i');
    if (icon) { icon.classList.remove('ph-fill'); icon.classList.add('ph-bold'); }
  });
  const mBtn = document.getElementById(`tab-mobile-${tabId}`);
  if (mBtn) {
    mBtn.classList.add('text-beni', 'font-bold');
    mBtn.classList.remove('text-slate-500', 'font-medium');
    const icon = mBtn.querySelector('i');
    if (icon) { icon.classList.remove('ph-bold'); icon.classList.add('ph-fill'); }
  }

  // 區塊顯示控制
  ['itinerary', 'packing', 'guides', 'tools'].forEach(sec => {
    const el = document.getElementById(`sec-${sec}`);
    if (el) el.classList.add('hidden');
  });
  const target = document.getElementById(`sec-${tabId}`);
  if (target) target.classList.remove('hidden');

  // 僅在每日行程分頁顯示手機版右下角 FAB
  const fab = document.getElementById('mobile-fab');
  if (fab) {
    if (tabId === 'itinerary') fab.classList.remove('hidden');
    else fab.classList.add('hidden');
  }

  // 精簡標題會收掉換行，只在每日行程開放編輯，避免把換行存丟
  document.getElementById('app-header').classList.toggle('compact', tabId !== 'itinerary');
  document.getElementById('app-main-title').contentEditable = tabId === 'itinerary';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- 橫向膠囊選單 ---
function renderDayTabsHeader() {
  const container = document.getElementById('day-tabs-header');
  if (!container) return;

  let html = '';
  appData.days.forEach((d, idx) => {
    const dayNum = idx + 1;
    const isActive = (activeDayFilter === dayNum);
    html += `
      <button onclick="selectSingleDay(${dayNum})" aria-pressed="${isActive}" class="lantern ${isActive ? 'on' : ''}">
        <span class="block text-[13px] font-bold">Day ${dayNum}</span>
        <span class="block text-xs">${d.city}</span>
      </button>
    `;
  });
  container.innerHTML = html;
  const on = container.querySelector('.on');
  if (on) container.scrollLeft = on.offsetLeft - (container.clientWidth - on.offsetWidth) / 2;
}

function selectSingleDay(dayNum) {
  activeDayFilter = dayNum;
  renderDayTabsHeader();
  renderTimeline();
  renderMap();
}

// --- 列印：不論停在哪個分頁、哪一天或哪個篩選，都印出全部行程 ---
function renderPrintout() {
  const cfg = flightConfigs[appData.selectedAirline] || flightConfigs.COMBO;
  document.getElementById('print-trip').innerHTML = `
    <h1 class="text-2xl font-black whitespace-pre-line">${esc(appData.mainTitle)}</h1>
    <p class="flex items-center gap-2 text-sm mt-2"><b>去程</b> ${flightLine(cfg.depInfo)}</p>
    <p class="flex items-center gap-2 text-sm mt-1 mb-4"><b>回程</b> ${flightLine(cfg.retInfo)}</p>
    ${timelineHtml(true).replaceAll('loading="lazy"', '')}`;
}
window.addEventListener('beforeprint', renderPrintout);

async function printTrip() {
  renderPrintout();
  // 等照片載入再列印，最多等 3 秒
  const photos = [...document.querySelectorAll('#print-trip img')].map(img => img.decode().catch(() => {}));
  await Promise.race([Promise.all(photos), new Promise(done => setTimeout(done, 3000))]);
  window.print();
}

function navigateDay(delta) {
  const nextDay = activeDayFilter + delta;
  if (nextDay >= 1 && nextDay <= appData.days.length) {
    selectSingleDay(nextDay);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  }
}

// --- 每日行程時間軸渲染 ---
function renderTimeline() {
  document.getElementById('timeline-container').innerHTML = timelineHtml();
}

function timelineHtml(printing = false) {
  let html = '';

  appData.days.forEach((dayData, dIdx) => {
    const dayNum = dIdx + 1;
    if (!printing && activeDayFilter !== dayNum) return;

    const meta = cityMeta[dayData.city] || cityMeta['大阪'];
    html += `
      <article class="bg-cardBg border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-soft print-shadow-none page-break space-y-4">
        
        <!-- 單日標題列 (含護照入境章城市徽章 + 實時天氣) -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div class="flex items-center gap-3">
            <!-- 護照入境章風格城市徽章 -->
            <div class="passport-stamp ${meta.stampClass} px-2.5 py-1 rounded-lg text-center leading-tight shrink-0">
              <div class="text-[9px] font-mono font-bold tracking-widest opacity-80">${meta.en}</div>
              <div class="text-xs font-black tracking-wider">${dayData.city}</div>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="bg-ink text-white font-mono font-bold text-xs px-2 py-0.5 rounded-md">DAY ${dayData.dayNum}</span>
                <span class="font-bold text-ink text-sm sm:text-base">${dayData.date}</span>
              </div>
              <div class="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                <i class="ph-fill ph-bed text-fuji"></i>
                <span>${dayData.hotel}</span>
              </div>
            </div>
          </div>
          ${dayProgressHtml(dayData)}
        </div>

        <!-- 當日主題 -->
        <div class="font-bold text-sm text-ink bg-sakura/70 px-3.5 py-2.5 rounded-xl border border-slate-200/50 flex items-center gap-2">
          <i class="ph-fill ph-map-pin-line text-beni text-base shrink-0"></i>
          <span>${dayData.title}</span>
        </div>

        <!-- 景點時間軸 -->
        <div class="space-y-3.5 relative pl-3 sm:pl-4 border-l-2 border-slate-200 ml-1.5 pt-1">
    `;

    dayData.spots.forEach((spot, sIdx) => {
      if (!printing && !matchesFilter(spot)) return;
      const locQuery = encodeURIComponent(spot.location || spot.title);
      const mapNavUrl = `https://www.google.com/maps/search/?api=1&query=${locQuery}`;
      let transitRouteUrl = '';
      if (sIdx > 0) {
        const prevSpot = dayData.spots[sIdx - 1];
        const prevLoc = encodeURIComponent(prevSpot.location || prevSpot.title);
        transitRouteUrl = `https://www.google.com/maps/dir/?api=1&origin=${prevLoc}&destination=${locQuery}&travelmode=transit`;
      }

      let tagClass = 'bg-fuji/10 text-fuji';
      if (spot.tag === '美食') tagClass = 'bg-beni/15 text-beni';
      if (spot.tag === '景點') tagClass = 'bg-plum/15 text-plum';
      if (spot.tag === '購物') tagClass = 'bg-purple-100 text-purple-700';
      if (spot.tag === '體驗') tagClass = 'bg-amber-100 text-amber-800';

      html += `
        <div class="relative pl-4 sm:pl-5 group">
          <!-- 時間軸圓點 -->
          <div class="absolute -left-[21px] sm:-left-[25px] top-3.5 w-3.5 h-3.5 rounded-full bg-oshiroi border-[3px] border-beni group-hover:scale-125 transition"></div>

          <div class="break-inside-avoid bg-oshiroi/70 border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 space-y-2.5 hover:border-fuji/50 hover:bg-white transition">
            
            <!-- 時間與操作列 -->
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="whitespace-nowrap font-mono font-bold text-xs text-fuji bg-white px-2 py-0.5 rounded-md border border-slate-200/70">${esc(spot.time)}</span>
                <span class="whitespace-nowrap text-[11px] px-2 py-0.5 rounded-full font-bold ${tagClass}">${esc(spot.tag)}</span>
                ${isVisited(spot) ? '<span class="text-[11px] px-2 py-0.5 rounded-full font-bold bg-plum text-white">已打卡</span>' : ''}
                ${forecastHtml(dayData, spot)}
              </div>
              
              <div class="flex items-center gap-1 no-print">
                <button onclick="moveSpot(${dIdx}, ${sIdx}, -1)" title="上移" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-sakura hover:text-ink ${sIdx === 0 ? 'opacity-25 pointer-events-none' : ''}">
                  <i class="ph-bold ph-arrow-up text-sm"></i>
                </button>
                <button onclick="moveSpot(${dIdx}, ${sIdx}, 1)" title="下移" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-sakura hover:text-ink ${sIdx === dayData.spots.length - 1 ? 'opacity-25 pointer-events-none' : ''}">
                  <i class="ph-bold ph-arrow-down text-sm"></i>
                </button>
                <button onclick="openEditEventModal(${dIdx}, ${sIdx})" class="h-8 px-2.5 bg-sakura hover:bg-slate-200 text-ink rounded-lg text-xs font-bold flex items-center gap-1 transition">
                  <i class="ph-bold ph-pencil-simple"></i> 編輯
                </button>
                <button onclick="askDeleteSpot(${dIdx}, ${sIdx})" title="刪除" class="w-8 h-8 rounded-lg flex items-center justify-center text-beni/80 hover:bg-beni/10 hover:text-beni transition">
                  <i class="ph-bold ph-trash text-sm"></i>
                </button>
              </div>
            </div>

            <!-- 景點照片、標題與簡介：點選開啟介紹 -->
            <button type="button" onclick="openSpot(${dIdx}, ${sIdx})" class="w-full text-left flex gap-3 sm:gap-4 group/spot">
              ${thumbHtml(spot)}
              <span class="min-w-0 flex-1 block">
                <span class="block font-bold text-ink text-sm sm:text-base group-hover/spot:text-plum">${esc(spot.title)}</span>
                <span class="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <i class="ph-fill ph-map-pin text-beni"></i>
                  <span>${esc(spot.location)}</span>
                </span>
                <span class="block text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-1.5">${esc(spot.desc)}</span>
                <span class="inline-flex items-center gap-1 text-xs font-bold text-plum mt-1.5 no-print">看介紹 <i class="ph-bold ph-caret-right"></i></span>
              </span>
            </button>

            <!-- 底部交通、費用與 Google 導航按鈕 -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pt-2.5 border-t border-slate-200/70 gap-2.5 text-xs">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500">
                ${spot.transit ? `<span class="flex items-center gap-1"><i class="ph-bold ph-path text-fuji"></i> ${esc(spot.transit)}</span>` : ''}
                ${spot.cost ? `<span class="flex items-center gap-1"><i class="ph-bold ph-coins text-amber-600"></i> ${esc(spot.cost)}</span>` : ''}
              </div>

              <div class="flex items-center gap-2 no-print">
                ${transitRouteUrl ? `
                  <a href="${transitRouteUrl}" target="_blank" rel="noopener" class="min-h-[38px] flex-1 sm:flex-none justify-center text-xs bg-fuji/10 hover:bg-fuji/20 text-fuji px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition">
                    <i class="ph-bold ph-train"></i> 交通路線
                  </a>
                ` : ''}
                <a href="${mapNavUrl}" target="_blank" rel="noopener" class="min-h-[38px] flex-1 sm:flex-none justify-center text-xs bg-plum hover:bg-[#2A1730] text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition">
                  <i class="ph-bold ph-navigation-arrow"></i> Google 導航
                </a>
              </div>
            </div>

          </div>
        </div>
      `;
    });

    if (!printing && !dayData.spots.some(matchesFilter)) {
      html += `<p class="text-sm text-slate-500 pl-4 py-4">這一天沒有符合篩選的行程。</p>`;
    }
    html += `</div>`;

    // 單日模式底部大面積「上一天 / 下一天」切換鍵 (單手大拇指好按)
    if (!printing) {
      html += `
        <div class="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 no-print">
          <button onclick="navigateDay(-1)" ${dayNum === 1 ? 'disabled' : ''} class="min-h-[48px] rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${dayNum === 1 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sakura hover:bg-slate-200 text-ink active:scale-[0.98]'}">
            <i class="ph-bold ph-caret-left text-base"></i> 上一天 ${dayNum > 1 ? `(Day ${dayNum - 1})` : ''}
          </button>
          <button onclick="navigateDay(1)" ${dayNum === appData.days.length ? 'disabled' : ''} class="min-h-[48px] rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${dayNum === appData.days.length ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-plum hover:bg-[#2A1730] text-white shadow-sm active:scale-[0.98]'}">
            下一天 ${dayNum < appData.days.length ? `(Day ${dayNum + 1})` : ''} <i class="ph-bold ph-caret-right text-base"></i>
          </button>
        </div>
      `;
    }

    html += `</article>`;
  });

  return html;
}

// --- 行程 CRUD ---
function moveSpot(dIdx, sIdx, dir) {
  const spots = appData.days[dIdx].spots;
  const target = sIdx + dir;
  if (target < 0 || target >= spots.length) return;
  [spots[sIdx], spots[target]] = [spots[target], spots[sIdx]];
  saveAppData();
}

function askDeleteSpot(dIdx, sIdx) {
  showConfirmDialog(`確定要刪除「${appData.days[dIdx].spots[sIdx].title}」嗎？`, () => deleteSpotConfirmed(dIdx, sIdx));
}

function deleteSpotConfirmed(dIdx, sIdx) {
  appData.days[dIdx].spots.splice(sIdx, 1);
  saveAppData();
}

function openAddEventModal(dIdx = activeDayFilter - 1) {
  document.getElementById('event-modal-title').innerHTML = '<i class="ph-bold ph-plus-circle text-beni"></i> 新增自訂行程';
  document.getElementById('modal-day-idx').value = dIdx;
  document.getElementById('modal-spot-idx').value = -1;
  populateDaySelect(dIdx);
  document.getElementById('modal-time').value = '10:00 - 11:30';
  document.getElementById('modal-title-input').value = '';
  document.getElementById('modal-location').value = '';
  document.getElementById('modal-tag').value = '景點';
  document.getElementById('modal-transit').value = '';
  document.getElementById('modal-cost').value = '';
  document.getElementById('modal-desc').value = '';
  document.getElementById('event-modal').classList.remove('hidden');
}

function openEditEventModal(dIdx, sIdx) {
  document.getElementById('event-modal-title').innerHTML = '<i class="ph-bold ph-pencil-simple text-beni"></i> 編輯行程項目';
  document.getElementById('modal-day-idx').value = dIdx;
  document.getElementById('modal-spot-idx').value = sIdx;
  populateDaySelect(dIdx);
  const spot = appData.days[dIdx].spots[sIdx];
  document.getElementById('modal-time').value = spot.time || '';
  document.getElementById('modal-title-input').value = spot.title || '';
  document.getElementById('modal-location').value = spot.location || '';
  document.getElementById('modal-tag').value = spot.tag || '景點';
  document.getElementById('modal-transit').value = spot.transit || '';
  document.getElementById('modal-cost').value = spot.cost || '';
  document.getElementById('modal-desc').value = spot.desc || '';
  document.getElementById('event-modal').classList.remove('hidden');
}

function populateDaySelect(selectedIdx) {
  const sel = document.getElementById('modal-day-select');
  sel.innerHTML = appData.days.map((d, idx) =>
    `<option value="${idx}" ${idx === selectedIdx ? 'selected' : ''}>Day ${d.dayNum} (${d.date}) - ${d.city}</option>`
  ).join('');
}

function closeEventModal() {
  document.getElementById('event-modal').classList.add('hidden');
}

function handleSaveEvent(e) {
  e.preventDefault();
  const dIdx = parseInt(document.getElementById('modal-day-select').value);
  const sIdx = parseInt(document.getElementById('modal-spot-idx').value);
  const title = document.getElementById('modal-title-input').value.trim();

  const prev = sIdx === -1 ? {} : appData.days[parseInt(document.getElementById('modal-day-idx').value)].spots[sIdx];
  const newSpot = {
    id: prev.id || `c-${Date.now()}`,
    time: document.getElementById('modal-time').value.trim(),
    title: title,
    location: document.getElementById('modal-location').value.trim() || title,
    tag: document.getElementById('modal-tag').value,
    transit: document.getElementById('modal-transit').value.trim(),
    cost: document.getElementById('modal-cost').value.trim(),
    desc: document.getElementById('modal-desc').value.trim()
  };

  // 換了地點就不再沿用原景點的照片與介紹
  if (prev.id && prev.location !== newSpot.location) newSpot.id = `c-${Date.now()}`;

  const fromDay = parseInt(document.getElementById('modal-day-idx').value);
  if (sIdx === -1) appData.days[dIdx].spots.push(newSpot);
  else if (fromDay === dIdx) appData.days[dIdx].spots[sIdx] = newSpot;
  else {
    // 改到別天：從原本那天移走，加到新的那天
    appData.days[fromDay].spots.splice(sIdx, 1);
    appData.days[dIdx].spots.push(newSpot);
  }

  saveAppData();
  closeEventModal();
}

// --- 切換航班 ---
function openFlightDialog() {
  const selected = appData.selectedAirline || 'COMBO';
  const dlg = document.getElementById('flight-dialog');
  dlg.innerHTML = `
    <div class="sheet-scroll custom-scrollbar p-5 sm:p-7">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 id="flight-dialog-title" class="text-xl sm:text-2xl font-black">切換航班</h2>
          <p class="text-sm text-slate-600 mt-1">票價是舊的估算，訂票前請重新查價</p>
        </div>
        <button onclick="document.getElementById('flight-dialog').close()" aria-label="關閉" class="w-11 h-11 shrink-0 rounded-full bg-sakura text-lg"><i class="ph-bold ph-x"></i></button>
      </div>
      <div class="grid gap-3 mt-5">
        ${Object.entries(flightConfigs).map(([code, cfg]) => `
          <button onclick="selectAirline('${code}')" aria-pressed="${code === selected}" class="text-left rounded-2xl p-4 transition border-2 ${code === selected ? 'border-beni bg-beni/5' : 'border-slate-200 bg-oshiroi hover:border-fuji/50'}">
            <span class="flex items-center justify-between gap-2">
              <span class="font-bold text-ink text-sm">${cfg.name}</span>
              ${code === selected ? '<span class="bg-beni text-white text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0">使用中</span>' : `<span class="text-xs font-bold text-fuji shrink-0">${cfg.priceTag}</span>`}
            </span>
            <span class="flex items-center gap-2 text-sm text-ink font-mono mt-2"><b class="text-plum font-sans">去程</b> ${flightLine(cfg.depInfo)}</span>
            <span class="flex items-center gap-2 text-sm text-ink font-mono mt-1"><b class="text-beni font-sans">回程</b> ${flightLine(cfg.retInfo)}</span>
            <span class="block text-xs text-slate-600 leading-relaxed mt-2">${cfg.note}</span>
          </button>`).join('')}
      </div>
    </div>`;
  dlg.showModal();
}

function selectAirline(code) {
  appData.selectedAirline = code;
  saveAppData();
  document.getElementById('flight-dialog').close();
}

// --- 行李清單 ---
function initDefaultPackingState() {
  packingState = {};
  Object.values(defaultPackingCategories).flat().forEach(item => {
    packingState[item] = false;
  });
  savePackingState();
}

function savePackingState() {
  localStorage.setItem('kansai_2027_packing_v2', JSON.stringify(packingState));
  renderPackingList();
}

function togglePackingItem(item) {
  packingState[item] = !packingState[item];
  savePackingState();
}

function addCustomPackingItem() {
  const input = document.getElementById('new-packing-item-input');
  const val = input.value.trim();
  if (!val) return;
  packingState[val] = false;
  input.value = '';
  savePackingState();
}

function resetPackingChecklistConfirmed() {
  initDefaultPackingState();
}

function renderPackingList() {
  const grid = document.getElementById('packing-grid');
  if (!grid) return;

  const keys = Object.keys(packingState);
  const checkedCount = keys.filter(k => packingState[k]).length;
  const totalCount = keys.length;
  const pct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  document.getElementById('packing-progress-text').innerText = `${checkedCount} / ${totalCount} (${pct}%)`;
  document.getElementById('packing-progress-bar').style.width = `${pct}%`;

  const categorized = {};
  Object.keys(defaultPackingCategories).forEach(cat => categorized[cat] = []);
  categorized["自訂項目"] = [];

  keys.forEach(item => {
    let matched = false;
    for (const cat of Object.keys(defaultPackingCategories)) {
      if (defaultPackingCategories[cat].includes(item)) {
        categorized[cat].push(item);
        matched = true;
        break;
      }
    }
    if (!matched) categorized["自訂項目"].push(item);
  });

  grid.innerHTML = Object.keys(categorized).map(cat => {
    const items = categorized[cat];
    if (items.length === 0) return '';
    const done = items.filter(i => packingState[i]).length;
    return `
      <div class="bg-oshiroi border border-slate-200/80 rounded-2xl p-4 space-y-2.5">
        <div class="flex items-center justify-between border-b border-slate-200/70 pb-2">
          <h3 class="font-bold text-ink text-xs sm:text-sm">${cat}</h3>
          <span class="text-xs font-mono font-bold text-fuji">${done}/${items.length}</span>
        </div>
        <div class="space-y-1">
          ${items.map(item => {
            const isChecked = packingState[item];
            const safeItem = esc(JSON.stringify(item));
            return `
              <label onclick="event.preventDefault(); togglePackingItem(${safeItem})" class="min-h-[38px] flex items-center gap-2.5 cursor-pointer px-1.5 py-1 rounded-lg hover:bg-sakura/60 transition select-none">
                <input type="checkbox" ${isChecked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 accent-plum pointer-events-none">
                <span class="text-xs sm:text-sm ${isChecked ? 'line-through text-slate-400' : 'text-ink font-medium'}">${esc(item)}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}
