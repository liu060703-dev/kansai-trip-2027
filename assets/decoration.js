// 頁面裝飾：依天氣預報換成晴、陰、雪、雨的效果，也可以在設定裡固定一種
const DECORATION_KEY = 'kansai_2027_decoration_v1';
const decorations = {
  auto: { name: '依天氣', icon: 'ph-cloud-sun' },
  sun: { name: '晴天', icon: 'ph-sun' },
  cloud: { name: '陰天', icon: 'ph-cloud' },
  snow: { name: '飄雪', icon: 'ph-snowflake' },
  rain: { name: '下雨', icon: 'ph-cloud-rain' },
  sakura: { name: '櫻花', icon: 'ph-flower' },
  off: { name: '關閉', icon: 'ph-prohibit' }
};

let decorationChoice = 'auto';
let effect = null; // 目前的效果：sun、cloud、snow、rain、sakura 或 null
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
  let kind = f.label.startsWith('晴') ? 'sun' : 'cloud';
  if (f.icon === 'ph-cloud-snow') kind = 'snow';
  if (/rain|lightning/.test(f.icon)) kind = 'rain';
  return { city: day.city, when: date === today ? '今天' : day.date, label: f.label, kind };
}

function updateDecoration() {
  const weather = decorationWeather();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let next = decorationChoice;
  let status = `固定顯示${decorations[decorationChoice].name}裝飾。`;
  if (decorationChoice === 'off') {
    next = null;
    status = '不顯示裝飾。';
  } else if (decorationChoice === 'auto') {
    next = calm ? null : weather?.kind || null;
    if (calm) status = '這台裝置開啟了「減少動態效果」，所以不會自動顯示裝飾。';
    else if (!weather) status = '目前沒有天氣預報，所以不顯示裝飾。';
    else status = `${weather.city}${weather.when}預報「${weather.label}」，顯示${decorations[next].name}裝飾。`;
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

// ==================== 動畫 ====================
// 每種效果的數量上限、每個佔的畫面面積、落下速度（像素／秒）
const effectSpecs = {
  sun: { max: 9, area: 45000, fall: 32 },
  cloud: { max: 7, area: 60000, fall: 0 },
  snow: { max: 110, area: 6500, fall: 45 },
  rain: { max: 100, area: 7000, fall: 620 },
  sakura: { max: 45, area: 16000, fall: 55 }
};

function resizeEffect() {
  const canvas = $('decoration');
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.getContext('2d').setTransform(scale, 0, 0, scale, 0, 0);
}

function startEffect(kind) {
  const running = effect !== null;
  effect = kind;
  $('decoration').hidden = !kind;
  if (!kind) return;
  resizeEffect();
  const spec = effectSpecs[kind];
  particles = Array.from({ length: Math.min(spec.max, Math.round(innerWidth * innerHeight / spec.area)) }, () => ({
    x: Math.random() * (innerWidth + 80) - 40,
    y: Math.random() * innerHeight,
    depth: 0.4 + Math.random() * 0.6,
    phase: Math.random() * 6.28
  }));
  if (!running) {
    lastFrame = performance.now();
    requestAnimationFrame(drawEffect);
  }
}

function drawSunlight(ctx, now) {
  const radius = Math.min(innerWidth, 900) * (0.95 + 0.05 * Math.sin(now / 2500));
  const glow = ctx.createRadialGradient(innerWidth, 0, 0, innerWidth, 0, radius);
  glow.addColorStop(0, 'rgba(255, 196, 84, 0.42)');
  glow.addColorStop(0.45, 'rgba(255, 205, 110, 0.16)');
  glow.addColorStop(1, 'rgba(255, 215, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, innerWidth, innerHeight);
}

function drawPetal(ctx, p, rgb, length, width) {
  ctx.fillStyle = `rgba(${rgb}, ${0.85 * p.depth})`;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, length * p.depth, width * p.depth * (0.4 + 0.6 * Math.abs(Math.cos(p.phase * 1.3))), p.phase, 0, 6.29);
  ctx.fill();
}

const drawParticle = {
  sun: (ctx, p) => drawPetal(ctx, p, '206, 58, 92', 6.5, 5.5),
  sakura: (ctx, p) => drawPetal(ctx, p, '231, 140, 168', 7, 4),
  cloud(ctx, p) {
    const w = 190 * p.depth + 60;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(1, 0.38);
    const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
    mist.addColorStop(0, 'rgba(128, 132, 164, 0.24)');
    mist.addColorStop(1, 'rgba(128, 132, 164, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(-w, -w, w * 2, w * 2);
    ctx.restore();
  },
  snow(ctx, p) {
    ctx.fillStyle = `rgba(158, 178, 220, ${0.85 * p.depth})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4 * p.depth, 0, 6.29);
    ctx.fill();
  },
  rain(ctx, p) {
    const length = 20 * p.depth;
    ctx.strokeStyle = `rgba(96, 116, 168, ${0.6 * p.depth})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - length * 0.113, p.y + length);
    ctx.stroke();
  }
};

// 每秒左右飄移的距離
function drift(p) {
  if (effect === 'rain') return -70 * p.depth;
  if (effect === 'cloud') return 14 * p.depth;
  return Math.sin(p.phase) * 16 - (effect === 'snow' ? 0 : 14);
}

function drawEffect(now) {
  if (!effect) return;
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  const ctx = $('decoration').getContext('2d');
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (effect === 'sun') drawSunlight(ctx, now);
  if (effect === 'cloud') {
    ctx.fillStyle = 'rgba(120, 126, 156, 0.07)';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
  }

  particles.forEach(p => {
    p.y += effectSpecs[effect].fall * p.depth * dt;
    p.x += drift(p) * dt;
    p.phase += dt;
    if (p.y > innerHeight + 20) { p.y = -20; p.x = Math.random() * (innerWidth + 80) - 40; }
    if (effect === 'cloud' && p.x > innerWidth + 260) p.x = -260;
    drawParticle[effect](ctx, p);
  });
  requestAnimationFrame(drawEffect);
}
