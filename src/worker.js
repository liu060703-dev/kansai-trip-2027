import { weatherCodes } from './weather-codes.js';

// 日本氣象廳府縣預報。weekArea 是一週預報的地區代碼，奈良只有全縣一區。
const cities = {
  京都: { office: '260000', area: '260010', weekArea: '260010', station: '61286' },
  大阪: { office: '270000', area: '270000', weekArea: '270000', station: '62078' },
  奈良: { office: '290000', area: '290010', weekArea: '290000', station: '64036' },
};
const KEY = 'jma-forecast';

const toNumber = v => (v === '' || v == null ? null : Number(v));
const pick = (series, code) => series.areas.find(a => a.area.code === code);

// 把「三天預報」和「一週預報」合併成每天一筆
export function parseForecast([short, week], city) {
  const days = {};
  const day = time => (days[time.slice(0, 10)] ??= { code: null, pop: null, min: null, max: null });

  const [weekSky, weekTemp] = week.timeSeries;
  const sky = pick(weekSky, city.weekArea);
  const temp = pick(weekTemp, city.station);
  weekSky.timeDefines.forEach((t, i) => Object.assign(day(t), { code: sky.weatherCodes[i], pop: toNumber(sky.pops[i]) }));
  weekTemp.timeDefines.forEach((t, i) => Object.assign(day(t), { min: toNumber(temp.tempsMin[i]), max: toNumber(temp.tempsMax[i]) }));

  // 三天預報較新、較細，用它補上今天，以及一週預報留白的欄位
  const [nearSky, nearPop, nearTemp] = short.timeSeries;
  nearSky.timeDefines.forEach((t, i) => { day(t).code = pick(nearSky, city.area).weatherCodes[i]; });
  const pops = {};
  nearPop.timeDefines.forEach((t, i) => { (pops[t.slice(0, 10)] ??= []).push(toNumber(pick(nearPop, city.area).pops[i])); });
  Object.entries(pops).forEach(([d, list]) => { day(d).pop ??= Math.max(...list); });
  nearTemp.timeDefines.forEach((t, i) => {
    const value = toNumber(pick(nearTemp, city.station).temps[i]);
    day(t)[t.slice(11, 13) === '00' ? 'min' : 'max'] ??= value;
  });

  const result = {};
  Object.keys(days).sort().forEach(d => {
    const { code, ...rest } = days[d];
    if (!code) return;
    // 當天的最低溫已過，氣象廳會重複填入最高溫
    if (rest.min === rest.max) rest.min = null;
    const [label, icon] = weatherCodes[code] || ['', 'ph-cloud'];
    result[d] = { label, icon, ...rest };
  });
  return { reportedAt: short.reportDatetime, days: result };
}

async function refresh(env) {
  const entries = await Promise.all(Object.entries(cities).map(async ([name, city]) => {
    const res = await fetch(`https://www.jma.go.jp/bosai/forecast/data/forecast/${city.office}.json`);
    if (!res.ok) throw new Error(`JMA ${city.office}: HTTP ${res.status}`);
    return [name, parseForecast(await res.json(), city)];
  }));
  const data = JSON.stringify({ fetchedAt: new Date().toISOString(), cities: Object.fromEntries(entries) });
  await env.FORECAST.put(KEY, data);
  return data;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/forecast') return env.ASSETS.fetch(request);
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=600', 'Access-Control-Allow-Origin': '*' };
    try {
      // 只有第一次部署後還沒跑過排程時，才會在這裡抓取
      return new Response((await env.FORECAST.get(KEY)) || (await refresh(env)), { headers });
    } catch (e) {
      console.error(e);
      return new Response('{"error":"forecast unavailable"}', { status: 502, headers: { ...headers, 'Cache-Control': 'no-store' } });
    }
  },

  // 每天台灣時間 21:00（UTC 13:00）更新；失敗時保留前一晚的預報
  async scheduled(event, env, ctx) {
    ctx.waitUntil(refresh(env));
  },
};
