# dsh-locale-zh-hant

一個為 DeepSeek Harness（DSH 0.3.0-rc.3）製作的精簡繁體中文插件：新增「繁體中文」介面語言，並讓助理以繁體中文回覆。

## 功能

- 在「設定 → 通用設定 → 語言」新增 **繁體中文**（`zh-Hant`）。選取後呼叫 DSH 的 `locale.setLocale()`，並把選擇記在瀏覽器 `localStorage` 的 `dsh-locale-zh-hant.preference`，重新載入時自動重新套用。舊版 `v0.1.0` 或舊 `dsh-multi-lang-ui` 留下的 `zh-TW` 偏好會自動遷移成 `zh-Hant`。
- 以 DSH 的 `locale.addLanguage()` 和 `locale.register()` 註冊 `zh` 的繁體版本，涵蓋 DSH 官方字串及其他有使用 locale 字典的第三方插件。
- 讀取目前執行期已註冊的簡中字典並即時轉換；不修改、不覆寫原本的字典。若其他插件已自行提供 `zh-Hant`，本插件會尊重它。
- 對沒有走 locale 字典的文案（例如 Claude-style 面板自有文字）提供顯示層後備轉換，包含目前頁面上的舊訊息。轉換只作用於畫面文字、`aria-label`、`title`、`placeholder`、`alt` 等顯示字串；不碰輸入框、程式碼區塊、檔案內容或已儲存的訊息。
- Host 端透過 `systemPrompt.section()` 加入回覆語言指示，要求之後的自然語言回覆使用繁體中文（台灣用語）；程式碼、命令、路徑、識別字和引文維持原文。

## 使用

1. 在 DSH 的插件頁安裝 `github:happysunguy841031/dsh-locale-zh-hant`，或執行：

   ```sh
   dsh plugin --profile desktop add github:happysunguy841031/dsh-locale-zh-hant
   ```

2. 到「設定 → 通用設定 → 語言」選擇「繁體中文」。
3. 立即生效；重新載入或重新開啟後會沿用上次的「繁體中文」選擇。

停用或移除本插件後，介面會回到 DSH 的語言設定；已選的偏好值可能留待下次選取時更新。

## 重新建置

```sh
node scripts/build-client.mjs
```

`src/client.template.js` 是瀏覽器端原始碼，`src/s2t.json` 是簡→繁對照，`src/overrides.json` 是 DSH 用語覆寫。建置會產生 `client.js`。

## 設計取捨

- 只使用 DSH 已公開的 locale 服務方法（`addLanguage`、`register`、`subscribe`、`getLocale`），不 monkey-patch DSH，也不強改 locale snapshot。
- `locale.dicts` 不是穩定的公開契約；本插件只讀取它來得知目前有哪些字典。若未來 DSH 改掉這個結構，官方字典仍會退回 `zh`，可再調整插件。
- 顯示層轉換是無障礙/第三方自製文案的後備方案，不是翻譯服務，也不會把你送進模型的內容轉成繁體。真正的回覆語言由系統提示詞處理。
- 不發出任何網路請求、不收集遙測、不需要 API key，也沒有安裝腳本。

## 已知限制

- 簡繁轉換是規則式（OpenCC `s2twp` 字表加 DSH 用語覆寫），同音異字仍可能出錯。
- 若第三方插件在執行期替換了自己的簡中字典，本插件會嘗試重新註冊對應的繁中版本。
- 畫面轉換不覆寫資料；已儲存的訊息本體仍是原本文字（重新載入後再由顯示層轉換），除非模型真的以繁體回覆。
- 只有 open shadow DOM 會被掃描；刻意封閉的 shadow root 不會被改寫。

## 檔案

- `index.js`：Host 端系統提示詞。
- `client.js`：建置後的瀏覽器 bundle（`src/client.template.js` 產生）。
- `src/s2t.json`、`src/overrides.json`：轉換字表。
- `scripts/build-client.mjs`：建置腳本。

## 授權

本插件原始碼採 MIT。`src/s2t.json` 的資料來源與授權見 `THIRD_PARTY_NOTICES.md`。
