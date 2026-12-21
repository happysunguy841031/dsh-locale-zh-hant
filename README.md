# dsh-locale-zh-hant

DeepSeek Harness 的繁體中文介面與回覆語言插件（測試於 DSH 0.3.0-rc.3）。

## 安全

**零依賴、零網路**：無 fetch／XHR／WebSocket、無安裝腳本、無遙測，不讀 API key。只在本機讀取 locale 字典與畫面文字；**不改檔案、程式碼或已儲存的訊息**。偏好存在 `localStorage`。可用 `node scripts/smoke.mjs` 驗證。

## 功能

- **介面**：Settings → General → Language 新增 **繁體中文（zh-Hant）**；轉換 DSH 與第三方插件字典，涵蓋選單、設定、外掛文字與已顯示訊息，其餘畫面文字以 DOM 後備轉換。
- **回覆**：以 system prompt 指示回覆與說明使用繁體中文。

## 限制

規則式轉換可能誤轉；不處理 closed shadow DOM。`locale.dicts` 為 DSH 內部結構，改版後缺字退回簡中。

MIT；字表授權見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 安裝

```sh
dsh plugin --profile desktop add github:happysunguy841031/dsh-locale-zh-hant
```
