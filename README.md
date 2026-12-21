# dsh-locale-zh-hant

DeepSeek Harness 的繁體中文語言外掛（測試於 DSH 0.3.0-rc.3）。

## 安全

- **機密性（Confidentiality）**：無 fetch／XHR／WebSocket、無遙測、不讀 API key；只讀取本機的 locale 字典與畫面文字。
- **完整性（Integrity）**：不改檔案、程式碼或已儲存的訊息；轉換只作用於畫面。
- **可用性（Availability）**：零依賴、無安裝腳本、不需網路。
- **儲存**：偏好只存 `localStorage`。
- **驗證**：可用 `node scripts/smoke.mjs` 測試。

## 功能

- **介面**：涵蓋選單、設定、外掛文案與已顯示訊息。
- **回覆**：System Prompt 指示模型以繁體中文回覆與說明。

## 使用

- 開啟 Settings（設定）→ General（通用設定）→ Language（語言）。
- 選擇 **zh-Hant**（繁體中文）。

## 限制

- 轉換採規則式字表，同音異義詞可能轉錯。
- 只轉換外掛能讀取的畫面文字；少數封閉式元件內的文字無法存取，會維持原文。
- 繁體字詞由 DSH 的簡體字典即時轉換，並套用少量用語修正，並非完整人工翻譯；若 DSH 改版使外掛讀不到字典，未轉換的字詞會維持簡體中文。
- 轉換只作用於畫面上看到的文字；原始檔案與已儲存的訊息保持原文。

## 授權

- 本插件程式碼採 MIT 授權。
- `src/s2t.json` 的簡繁字表出自 OpenCC 與 dsh-locale-zh-tw。
- 來源與授權全文見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 安裝

```sh
dsh plugin --profile desktop add github:happysunguy841031/dsh-locale-zh-hant
```
