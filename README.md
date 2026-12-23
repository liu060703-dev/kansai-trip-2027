# 京阪奈 7天6夜 自由行隨身攻略 (2027/1/17 - 1/23)

單頁式關西旅遊隨身手冊，支援手機與桌面操作，個人資料只存在瀏覽器 `localStorage`。

## 主要功能

- **每日行程**：單日切換、類別篩選、收藏，可新增、編輯、排序與刪除。
- **景點彈出頁**：照片、介紹、開放時間、門票、注意事項、個人筆記與分享連結。
- **天氣預報**：日本氣象廳近 7 日預報，每晚 21:00（台灣時間）更新；還沒有預報時顯示「無資料」。
- **互動地圖與我的位置**：按下才定位，標出各景點的直線距離與最近一站，位置不上傳也不儲存。
- **頁面裝飾**：依預報換成晴天光暈與紅梅、陰天薄雲、飄雪或下雨，也可在「設定」固定一種或關閉。
- **列印／PDF**：不論停在哪個分頁或哪一天，都會印出全部 7 天行程。
- **旅遊攻略**：四個功能塊各自一頁：必吃名單、優惠條碼彈出頁、交通建議、USJ 攻略與官方 App 連結。

## 線上連結

- **Cloudflare Workers**：`https://kansai-trip-2027.liu060703.workers.dev/`
- **GitHub Pages**：`https://liu060703-dev.github.io/kansai-trip-2027/`

## 檔案

| 路徑 | 內容 |
| --- | --- |
| `assets/data.js` | 行程、航班、行李與景點介紹 |
| `assets/photos.js` | 照片網址、作者與授權（Wikimedia Commons） |
| `assets/airlines/` | 航空公司圖標，商標屬各公司所有，僅用於識別航班 |
| `assets/icons/` | 網站圖標（使用者提供的圖片；分頁小圖示取中間的角色） |
| `assets/app.js`、`assets/extras.js` | 行程編輯、互動功能 |
| `assets/location.js` | 定位與距離 |
| `assets/decoration.js` | 飄雪、下雨等頁面裝飾 |
| `src/worker.js` | 預報 API 與每日排程 |
| `src/app.css` | 樣式來源，編譯成 `assets/tailwind.css` |

## 本機預覽與佈署

```powershell
npm install
npm test
npm run build:css        # 改過樣式或 class 後執行
python -m http.server 8080

npm.cmd run deploy:cf    # 佈署至 Cloudflare Workers
```
