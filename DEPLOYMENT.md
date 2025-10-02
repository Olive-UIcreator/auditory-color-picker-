# 🚀 GitHub Pages 部署指南

## 快速部署

### 方法一：使用部署腳本（推薦）

1. **建立GitHub儲存庫**：
   - 前往 https://github.com
   - 點擊「New repository」
   - 儲存庫名稱：`auditory-color-picker`
   - 選擇「Public」
   - **不要**勾選任何額外選項

2. **執行部署腳本**：
   ```bash
   ./deploy.sh [您的GitHub用戶名] auditory-color-picker
   ```

3. **啟用GitHub Pages**：
   - 前往儲存庫的「Settings」→「Pages」
   - Source選擇「Deploy from a branch」
   - Branch選擇「main」，Folder選擇「/ (root)」
   - 點擊「Save」

### 方法二：手動部署

1. **建立GitHub儲存庫**（同上）

2. **連接本地儲存庫**：
   ```bash
   git remote add origin https://github.com/[用戶名]/auditory-color-picker.git
   git branch -M main
   git push -u origin main
   ```

3. **啟用GitHub Pages**（同上）

## 部署後驗證

### 檢查清單

- [ ] 代碼已推送到GitHub
- [ ] GitHub Pages已啟用
- [ ] 網站可正常訪問
- [ ] 所有功能正常運作：
  - [ ] 色彩選擇器
  - [ ] 音頻播放
  - [ ] 鍵盤控制
  - [ ] 錄音功能

### 常見問題

**Q: 網站顯示404錯誤**
A: 請確認GitHub Pages已正確啟用，並等待5-10分鐘讓部署完成

**Q: 音頻無法播放**
A: 現代瀏覽器需要用戶互動才能播放音頻，請點擊頁面後再測試

**Q: 某些功能在手機上無法使用**
A: 請確認使用支援Web Audio API的瀏覽器（Chrome、Safari、Firefox）

## 網站功能

### 🎨 主要功能
- **色彩選擇**：HSV色彩選擇器
- **聲音體驗**：每個色彩對應不同音調
- **調性切換**：12個大調音階
- **鍵盤彈奏**：使用鍵盤彈奏音符
- **錄音功能**：錄製並匯出音頻

### ⌨️ 快捷鍵
- `Space`：開始/停止音頻播放
- `H`：切換到Hex色彩模式
- `F1`：開始/停止錄音
- `F2`：匯出錄音檔案
- `F3`：清除錄音
- `F4`：切換鍵盤控制

### 🎵 鍵盤控制
- **數字鍵 1-7**：基礎音階
- **字母鍵 Q-U**：高八度音階
- **字母鍵 A-J**：低八度音階

## 技術規格

- **前端**：純JavaScript（ES6模組）
- **音頻**：Web Audio API
- **錄音**：MediaRecorder API
- **相容性**：Chrome 66+, Firefox 60+, Safari 14+, Edge 79+

## 專案結構

```
src/
├── lib/
│   ├── audio-engine.js      # 音頻引擎
│   ├── keyboard-controller.js # 鍵盤控制器
│   └── recording-engine.js  # 錄音引擎
├── components/
│   ├── HSVColorPicker.js    # HSV色彩選擇器
│   ├── HueRing.js          # 色相環
│   ├── ColorValueDisplay.js # 色彩數值顯示
│   ├── RecordingControl.js  # 錄音控制
│   └── KeyboardControl.js   # 鍵盤控制
├── assets/
│   └── styles/
│       └── main.css        # 主要樣式
└── main.js                 # 主程式
```

---

**享受您的聲音色彩選擇器！** 🎨🎵
