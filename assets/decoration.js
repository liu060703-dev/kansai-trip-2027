// 頁面裝飾：依天氣預報飄雪或下雨，也可以在設定裡固定一種
const DECORATION_KEY = 'kansai_2027_decoration_v1';
const decorations = {
  auto: { name: '依天氣', icon: 'ph-cloud-sun' },
  snow: { name: '飄雪', icon: 'ph-snowflake' },
  rain: { name: '下雨', icon: 'ph-cloud-rain' },
  sakura: { name: '櫻花', icon: 'ph-flower' },
  off: { name: '關閉', icon: 'ph-prohibit' }
};

let decorationChoice = 'auto';
let effect = null; // 目前飄落的種類：snow、rain、sakura 或 null
let particles = [];
let lastFrame = 0;

// 正在看的那天有預報就用那天的，還沒有就用當地今天的
function decorationWeather() {
  const day = appData.days[activeDayFilter - 1];
  const days = forecast.cities[day.city]?.days || {};
  const [, m, d] = String(day.date).match(/(\d+)\/(\d+)/) || [];
  const tripDate = m && `2027-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  const date = days[tripDate] ? tripDate : today;
  const f = days[date];
  if (!f) return null;
  const kind = f.icon === 'ph-cloud-snow' ? 'snow' : /rain|lightning/.test(f.icon) ? 'rain' : null;
  return { city: day.city, when: date === today ? '今天' : day.date, label: f.label, kind };
}

function updateDecoration() {
  const weather = decorationWeather();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let next = decorationChoice;
  let status = `固定顯示${decorations[decorationChoice].name}。`;
  if (decorationChoice === 'off') {
    next = null;
    status = '不顯示裝飾。';
  } else if (decorationChoice === 'auto') {
    next = calm ? null : weather?.kind || null;
    if (calm) status = '這台裝置開啟了「減少動態效果」，所以不會自動飄落。';
    else if (!weather) status = '目前沒有天氣預報，所以沒有飄落效果。';
    else status = `${weather.city}${weather.when}預報「${weather.label}」，${next ? `正在${decorations[next].name}` : '沒有雨雪，所以沒有飄落效果'}。`;
  }

  $('decoration-options').innerHTML = Object.entries(decorations).map(([key, o]) => `
    <button onclick="setDecoration('${key}')" aria-pressed="${key === decorationChoice}" class="min-h-[64px] rounded-xl border text-xs sm:text-sm font-bold flex flex-col items-center justify-center gap-1 transition ${key === decorationChoice ? 'bg-ink text-white border-ink' : 'bg-oshiroi text-ink border-slate-300 hover:border-fuji'}">
      <i class="ph-bold ${o.icon} text-xl"></i> ${o.name}
    </button>`).join('');
  $('decoration-status').textContent = status;

  if (next !== effect) startEffect(next);
}

function setDecoration(key) {
  decorationChoice = key;
  localStorage.setItem(DECORATION_KEY, key);
  updateDecoration();
}

function initDecoration() {
  const saved = localStorage.getItem(DECORATION_KEY);
  if (decorations[saved]) decorationChoice = saved;
  addEventListener('resize', resizeEffect);
  updateDecoration();
}

// ==================== 飄落動畫 ====================
function resizeEffect() {
  const canvas = $('decoration');
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.getContext('2d').setTransform(scale, 0, 0, scale, 0, 0);
}

function newParticle() {
  const p = { x: Math.random() * (innerWidth + 80) - 40, y: Math.random() * innerHeight, depth: 0.4 + Math.random() * 0.6, phase: Math.random() * 6.28 };
  p.speed = { snow: 45, rain: 620, sakura: 55 }[effect] * p.depth;
  return p;
}

function startEffect(kind) {
  const running = effect !== null;
  effect = kind;
  $('decoration').hidden = !kind;
  if (!kind) return;
  resizeEffect();
  const count = Math.min({ snow: 110, rain: 100, sakura: 45 }[kind], Math.round(innerWidth * innerHeight / { snow: 6500, rain: 7000, sakura: 16000 }[kind]));
  particles = Array.from({ length: count }, newParticle);
  if (!running) {
    lastFrame = performance.now();
    requestAnimationFrame(drawEffect);
  }
}

function drawEffect(now) {
  if (!effect) return;
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  const ctx = $('decoration').getContext('2d');
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  particles.forEach(p => {
    p.y += p.speed * dt;
    p.phase += dt;
    p.x += (effect === 'rain' ? -70 * p.depth : Math.sin(p.phase) * 16 - (effect === 'sakura' ? 14 : 0)) * dt;
    if (p.y > innerHeight + 20) { p.y = -20; p.x = Math.random() * (innerWidth + 80) - 40; }

    if (effect === 'rain') {
      const length = 20 * p.depth;
      ctx.strokeStyle = `rgba(96, 116, 168, ${0.6 * p.depth})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - length * 0.113, p.y + length);
      ctx.stroke();
    } else if (effect === 'snow') {
      ctx.fillStyle = `rgba(158, 178, 220, ${0.85 * p.depth})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 * p.depth, 0, 6.29);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(231, 140, 168, ${0.85 * p.depth})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 7 * p.depth, 4 * p.depth * (0.4 + 0.6 * Math.abs(Math.cos(p.phase * 1.3))), p.phase, 0, 6.29);
      ctx.fill();
    }
  });
  requestAnimationFrame(drawEffect);
}
