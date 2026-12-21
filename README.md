# dsh-locale-zh-hant

DeepSeek Harness 的繁體中文語言外掛（測試於 DSH 0.3.0-rc.3）。

## 安全

- **零依賴、零網路**：無 fetch／XHR／WebSocket、無安裝腳本、無遙測，不讀 API key。
- **只在本機處理**：只讀取 locale 字典與畫面文字；不改檔案、程式碼或已儲存的訊息。
- **偏好只存 `localStorage`**。
- **可用 `node scripts/smoke.mjs` 驗證**。

## 功能

- **介面**：轉換 DSH 與第三方插件字典，涵蓋選單、設定、外掛文字與已顯示訊息，其餘畫面文字以 DOM 後備轉換。
- **回覆**：以 system prompt 指示回覆與說明使用繁體中文。

## 使用

- 開啟 Settings（設定）→ General（通用設定）→ Language（語言）。
- 選擇 **zh-Hant（繁體中文）**。

## 限制

- 轉換採規則式字表，同音異義詞可能轉錯。
- 只處理一般 DOM 與開放的 shadow DOM；封閉的 shadow root 內文字不會轉換。
- 翻譯來自 DSH 目前註冊的簡中字典。DSH 改版若改變這個結構，缺漏的詞條會退回簡體中文。
- 顯示層轉換只影響畫面，不會改寫原始檔或已儲存的訊息。

## 授權

本插件程式碼採 MIT 授權。`src/s2t.json` 的簡繁字表出自 OpenCC 與 dsh-locale-zh-tw，來源與授權全文見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 安裝

```sh
dsh plugin --profile desktop add github:happysunguy841031/dsh-locale-zh-hant
```
