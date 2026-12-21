# dsh-locale-zh-hant

DeepSeek Harness（DSH）的繁體中文介面與回覆語言插件，測試於 DSH 0.3.0-rc.3。

## 安全

- **零依賴、零網路**：沒有 runtime dependencies、install scripts、fetch、XHR 或 WebSocket；不收集遙測，也不需要 API key。
- **只在本機處理 UI**：只讀取已載入的 locale 字典與畫面文字，透過官方 locale API 註冊 `zh-Hant` 字典；偏好存在 `localStorage`。
- **不改原始資料**：不改檔案、程式碼或已儲存的訊息。顯示層轉換只在瀏覽器 DOM 中進行，重新載入後重新套用。
- **可自行驗證**：`node scripts/smoke.mjs`；runtime 檔案沒有任何 `http(s)://` URL。

## 功能

- **介面**：在 Settings → General → Language（設定 → 通用設定 → 語言）新增「繁體中文」（`zh-Hant`）。轉換 DSH 與第三方插件的字典；未走字典的文案以 DOM 後備轉換，涵蓋 `aria-label`、`title`、`placeholder`、`alt` 與 open shadow DOM，並跳過輸入框與程式碼。
- **回覆**：Host 以 `systemPrompt.section()` 加入語言指示，讓自然語言回覆使用繁體中文（台灣用語）；程式碼、命令、路徑與引文維持原文。
- **偏好**：儲存在 `localStorage`；v0.1.0 或舊 `dsh-multi-lang-ui` 的 `zh-TW` 偏好會自動遷移成 `zh-Hant`。

## 安裝

1. 在 DSH 的插件頁安裝 `github:happysunguy841031/dsh-locale-zh-hant`，或執行：

   ```sh
   dsh plugin --profile desktop add github:happysunguy841031/dsh-locale-zh-hant
   ```

2. 到「設定 → 通用設定 → 語言」選「繁體中文」。重新載入或重新開啟後仍會沿用。

## 限制

- 轉換是規則式（OpenCC `s2twp` 字表加 DSH 用語覆寫），同音字仍可能出錯。
- 只掃描 open shadow DOM；源文件與已儲存的訊息不會被改寫。
- `locale.dicts` 是 DSH 內部結構，本插件只讀取它；未來 DSH 若改動該結構，缺少的翻譯會退回 `zh`。

## 開發

```sh
node scripts/build-client.mjs   # 產生 client.js
node scripts/smoke.mjs          # 執行檢查
```

原始碼採 MIT；轉換字表來源與授權見 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
