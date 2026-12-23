import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/worker.js" with { type: "cf-worker" };

export default defineConfig({
  accountId: "c95eb3b495b6a27223103b763135f183",
  worker: {
    name: "kansai-trip-2027",
    entrypoint,
    compatibilityDate: "2026-11-01",
    workersDev: true,
    // 每天台灣時間 21:00 抓日本氣象廳預報（cron 用 UTC）
    triggers: [triggers.scheduled({ schedule: "0 13 * * *" })],
    env: {
      ASSETS: bindings.assets(),
      FORECAST: bindings.kv({ id: "c46041b8f8c44ef998b532c4df49689d" }),
    },
  },
});
