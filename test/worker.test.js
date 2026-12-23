import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseForecast } from '../src/worker.js';

const day = n => `2027-01-${n}T00:00:00+09:00`;
const sample = [
  { reportDatetime: '2027-01-16T17:00:00+09:00', timeSeries: [
    { timeDefines: ['2027-01-16T17:00:00+09:00', day(17)], areas: [{ area: { code: 'A' }, weatherCodes: ['100', '203'] }] },
    { timeDefines: ['2027-01-16T18:00:00+09:00', day(17), '2027-01-17T06:00:00+09:00'], areas: [{ area: { code: 'A' }, pops: ['0', '20', '60'] }] },
    { timeDefines: [day(17), '2027-01-17T09:00:00+09:00'], areas: [{ area: { code: 'S' }, temps: ['2', '9'] }] },
  ] },
  { reportDatetime: '2027-01-16T17:00:00+09:00', timeSeries: [
    { timeDefines: [day(17), day(18)], areas: [{ area: { code: 'W' }, weatherCodes: ['200', '400'], pops: ['', '70'] }] },
    { timeDefines: [day(17), day(18)], areas: [{ area: { code: 'S' }, tempsMin: ['', '-1'], tempsMax: ['', '5'] }] },
  ] },
];
const city = { office: 'X', area: 'A', weekArea: 'W', station: 'S' };

test('合併三天與一週預報，空白欄位用三天預報補上', () => {
  const { days } = parseForecast(sample, city);
  assert.deepEqual(days['2027-01-17'], { label: '陰時雨', icon: 'ph-cloud-rain', pop: 60, min: 2, max: 9 });
  assert.deepEqual(days['2027-01-18'], { label: '雪', icon: 'ph-cloud-snow', pop: 70, min: -1, max: 5 });
  assert.equal(days['2027-01-25'], undefined);
});

test('有存檔就直接回傳，不再連氣象廳', async () => {
  const env = { FORECAST: { get: async () => '{"saved":true}' } };
  const res = await worker.fetch(new Request('https://x.test/api/forecast'), env);
  assert.deepEqual(await res.json(), { saved: true });
});
