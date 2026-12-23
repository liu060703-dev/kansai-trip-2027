// 我的位置：按下按鈕才定位，只在瀏覽器裡計算距離，不上傳也不儲存
const NEARBY_KM = 100; // 離行程超過這個距離，就不標每一站的距離

let here = null; // { ll: [緯度, 經度], accuracy: 公尺 }
let locationState = 'idle'; // idle、loading、ready、error
let locationError = '';

const locationErrors = {
  1: '沒有取得定位權限。iPhone 請到「設定」→「隱私權與安全性」→「定位服務」，允許你使用的瀏覽器，再重新整理網頁。',
  2: '目前收不到定位訊號，請到室外或開啟 Wi-Fi 再試一次。',
  3: '定位花太久了，請再試一次。'
};

function locateMe() {
  if (locationState === 'loading') return;
  if (!navigator.geolocation) {
    locationState = 'error';
    locationError = '這個瀏覽器不支援定位。';
    renderTimeline();
    return;
  }
  locationState = 'loading';
  renderTimeline();
  navigator.geolocation.getCurrentPosition(pos => {
    if (locationState !== 'loading') return; // 等待時已按關閉
    here = { ll: [pos.coords.latitude, pos.coords.longitude], accuracy: pos.coords.accuracy };
    locationState = 'ready';
    renderTimeline();
    if (isNearTrip() && !mapVisible) toggleMap();
    else renderMap();
  }, err => {
    if (locationState !== 'loading') return;
    here = null;
    locationState = 'error';
    locationError = locationErrors[err.code] || locationErrors[2];
    renderTimeline();
    renderMap();
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
}

function clearLocation() {
  here = null;
  locationState = 'idle';
  renderTimeline();
  renderMap();
}

function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b[0] - a[0]) * rad / 2) ** 2
    + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function formatDistance(km) {
  if (km < 1) return `${Math.max(10, Math.round(km * 100) * 10)} 公尺`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString()} 公里`;
}

// 高雄機場不算在關西行程裡
function nearestSpot(days) {
  return days.flatMap(d => d.spots)
    .filter(s => detailOf(s).ll && detailOf(s).ll[1] > 130)
    .map(spot => ({ spot, km: distanceKm(here.ll, detailOf(spot).ll) }))
    .sort((a, b) => a.km - b.km)[0];
}

const isNearTrip = () => Boolean(here) && nearestSpot(appData.days)?.km <= NEARBY_KM;

function distanceHtml(dayData, spot) {
  const ll = detailOf(spot).ll;
  if (!ll || ll[1] < 130 || !isNearTrip()) return '';
  const nearest = nearestSpot([dayData]).spot === spot;
  return `<span class="no-print inline-flex items-center gap-1 whitespace-nowrap text-[11px] px-2 py-0.5 rounded-md font-bold ${nearest ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-900'}"><i class="ph-fill ph-map-pin"></i> ${nearest ? '最近・' : ''}${formatDistance(distanceKm(here.ll, ll))}</span>`;
}

function renderLocationBar() {
  const bar = $('location-bar');
  bar.hidden = locationState === 'idle';
  $('locate-button').setAttribute('aria-pressed', locationState === 'ready');
  if (bar.hidden) return;

  let message = '正在取得位置…';
  if (locationState === 'error') message = locationError;
  if (locationState === 'ready') {
    if (isNearTrip()) {
      const { spot, km } = nearestSpot([appData.days[activeDayFilter - 1]]) || {};
      message = `${spot ? `這天離你最近：<b>${esc(spot.title)}</b>，直線 ${formatDistance(km)}。` : '這天沒有可以計算距離的景點。'}定位誤差約 ${formatDistance(here.accuracy / 1000)}。`;
    } else {
      message = `已定位。你離最近的行程景點約 ${formatDistance(nearestSpot(appData.days)?.km || 0)}，到關西後再按一次，就會標出每一站的距離。`;
    }
  }
  bar.innerHTML = `
    <i class="ph-bold ph-gps-fix text-blue-700 text-lg shrink-0"></i>
    <p class="flex-1 min-w-0" role="status">${message}</p>
    ${locationState === 'loading' ? '' : `<button onclick="locateMe()" class="min-h-[40px] px-3 rounded-xl bg-blue-700 text-white font-bold shrink-0">${locationState === 'error' ? '重試' : '更新'}</button>`}
    <button onclick="clearLocation()" aria-label="關閉定位" class="w-10 h-10 rounded-xl bg-white text-ink shrink-0"><i class="ph-bold ph-x"></i></button>`;
}

// 在地圖上畫出目前位置與誤差範圍
function drawHere(points) {
  if (!isNearTrip()) return;
  L.circle(here.ll, { radius: here.accuracy, color: '#1D4ED8', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(mapLayer);
  const icon = L.divIcon({ className: '', iconSize: [20, 20], html: '<span class="here-dot"></span>' });
  L.marker(here.ll, { icon, title: '我的位置', alt: '我的位置', zIndexOffset: 1000 }).addTo(mapLayer);
  points.push(here.ll);
}
