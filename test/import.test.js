import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load(saved) {
  const store = { ...saved };
  const ctx = vm.createContext({ localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, location: { hostname: 'x' }, console });
  vm.runInContext(['data', 'photos', 'extras'].map(f => fs.readFileSync(`assets/${f}.js`, 'utf8')).join('\n') + '\n;globalThis.out = { importNineDayTrip, importSevenDayTrip, updateSavedTrip, defaultItineraryData, legacySpots, spotDetails };', ctx);
  return { ...ctx.out, store };
}

test('每個預設行程都有介紹，6 天日期連續', () => {
  const { defaultItineraryData: d, spotDetails } = load({});
  assert.deepEqual(Array.from(d.days, x => x.date.split(' ')[0]), ['1/16', '1/17', '1/18', '1/19', '1/20', '1/21']);
  const ids = d.days.flatMap(x => Array.from(x.spots, s => s.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(spotDetails).sort());
});

test('舊的 9 天存檔會保留修改、刪除與自訂景點', () => {
  const { legacySpots } = load({});
  const days = Array.from({ length: 9 }, () => ({ spots: [] }));
  Object.entries(legacySpots).forEach(([title, s], i) => days[Math.floor(i / 5)].spots.push({ title, desc: s.desc, transit: s.transit, cost: s.cost }));
  const all = days.flatMap(d => d.spots);
  all.find(s => s.title.startsWith('清水寺')).desc = '我改過的說明';
  days.forEach(d => { d.spots = d.spots.filter(s => !s.title.startsWith('錦市場')); });
  days[8].spots.push({ title: '自訂景點', time: '09:00', location: 'X', tag: '景點', desc: '', transit: '', cost: '' });
  const old = JSON.stringify({ mainTitle: '我的旅行', selectedAirline: 'BR', days });

  const { importNineDayTrip, store } = load({ kansai_2027_app_v2: old });
  const trip = importNineDayTrip();
  const spots = trip.days.flatMap(d => Array.from(d.spots));
  assert.equal(trip.days.length, 6);
  assert.equal(trip.mainTitle, '我的旅行');
  assert.equal(trip.selectedAirline, 'BR');
  assert.equal(spots.find(s => s.id === 'd2-1').desc, '我改過的說明');
  assert.ok(!spots.some(s => s.title.startsWith('錦市場')));
  assert.ok(trip.days[5].spots.some(s => s.title === '自訂景點'));
  assert.ok(spots.some(s => s.id === 'd7-4'));
  assert.equal(store.kansai_2027_app_v2, old);
});

test('存檔裡舊的回程時間會更新，自己改過的時間不動', () => {
  const { updateSavedTrip } = load({});
  const trip = { days: [{ spots: [{ id: 'd1-1', time: '', desc: '九天旅程從這裡開始。' }, { id: 'd7-5', time: '17:30 - 20:00' }, { id: 'd7-6', time: '20:35 - 22:50' }, { id: 'c-1', time: '20:35 - 22:50' }] }] };
  updateSavedTrip(trip);
  assert.deepEqual(trip.days[0].spots.map(s => s.time), ['', '17:30 - 20:00', '20:10 - 22:45', '20:35 - 22:50']);
  assert.equal(trip.days[0].spots[0].desc, '七天旅程從這裡開始。');
});

test('7 天存檔搬到 6 天版：拿掉大阪城那天，保留修改、刪除、自訂景點與航班', () => {
  const day = (...spots) => ({ date: '1/17 (日)', spots });
  const old = JSON.stringify({ mainTitle: '我的旅行', selectedAirline: 'BR', days: [
    day({ id: 'd1-1', title: 'a', desc: '入境，七天旅程從這裡開始。' }),
    day({ id: 'd2-3', title: '錦市場', desc: '我改過的說明' }),
    day(),
    day({ id: 'd4-3', time: '13:00', title: '春日大社 & 奈良町志津香釜飯', desc: '自己寫的' }),
    day(),
    day({ id: 'd6-1', title: '大阪城' }, { id: 'c-9', title: '自訂景點' }),
    day({ id: 'd7-6', time: '20:35 - 22:50', title: '圓滿結束 7 天旅程' })
  ] });
  const { importSevenDayTrip, store } = load({ kansai_2027_app_v3: old });
  const trip = importSevenDayTrip();
  assert.deepEqual(Array.from(trip.days, d => d.date.split(' ')[0]), ['1/16', '1/17', '1/18', '1/19', '1/20', '1/21']);
  assert.deepEqual(Array.from(trip.days, d => Array.from(d.spots, s => s.id).join()), ['d1-1', 'd2-3', '', 'd4-3', '', 'c-9,d7-6']);
  assert.equal(trip.days[0].spots[0].desc, '入境，六天旅程從這裡開始。');
  assert.equal(trip.days[1].spots[0].desc, '我改過的說明');
  assert.deepEqual({ ...trip.days[3].spots[0] }, { id: 'd4-3', time: '13:00', title: '春日大社 & 奈良釜飯午餐', desc: '自己寫的' });
  assert.equal(trip.days[5].spots[1].title, '圓滿結束 6 天旅程');
  assert.equal(trip.days[5].spots[1].time, '20:10 - 22:45');
  assert.equal(trip.selectedAirline, 'BR');
  assert.equal(trip.mainTitle, '我的旅行');
  assert.equal(store.kansai_2027_app_v3, old);
  assert.deepEqual(JSON.parse(store.kansai_2027_app_v4), JSON.parse(JSON.stringify(trip)));
});
