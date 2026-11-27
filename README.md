# 京阪神奈 9天8夜 自由行隨身攻略 (2027/1/17 - 1/25)

單頁式關西旅遊隨身手冊，支援手機與桌面操作，資料自動儲存於瀏覽器 `localStorage`。

## 主要功能

- **每日行程表**：Day 1–Day 9 單日切換 / 9 天全覽、景點新增/編輯/排序/刪除、Google 地圖導航與大眾運輸路線連結、Open-Meteo 城市即時天氣。
- **航班設定**：四種出發方案即時切換，同步更新首頁登機證橫幅。
- **行李打包清單**：分類勾選、進度條追蹤與自訂項目新增。
- **旅遊攻略 & 優惠券**：免稅購物優惠券、關西交通票券建議與 USJ 實戰攻略。

## 線上連結

- **GitHub Pages**：`https://liu060703-dev.github.io/kansai-trip-2027/`
- **Cloudflare Workers**：`https://kansai-trip-2027.liu060703.workers.dev/`

## 本機預覽與佈署

```powershell
# 本機預覽
python -m http.server 8080

# 佈署至 Cloudflare Workers
npm.cmd run prepare:dist
cf.cmd deploy ./dist
```
