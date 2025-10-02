/**
 * 數值顯示與編輯元件
 * 負責顏色數值的顯示、編輯和輸入驗證
 */

class ColorValueDisplay {
    constructor(colorPicker) {
        this.colorPicker = colorPicker;
        this.currentMode = 'hex'; // hex, rgb, hsv
        
        this.initElements();
        this.initEventListeners();
    }
    
    /**
     * 初始化 DOM 元素
     */
    initElements() {
        this.tabs = document.querySelectorAll('.tab');
        this.hexInput = document.getElementById('hexValue');
        this.rgbValues = document.getElementById('rgbValues');
        this.hsvValues = document.getElementById('hsvValues');
        this.rInput = document.getElementById('rValue');
        this.gInput = document.getElementById('gValue');
        this.bInput = document.getElementById('bValue');
        this.hInput = document.getElementById('hValue');
        this.sInput = document.getElementById('sValue');
        this.vInput = document.getElementById('vValue');
    }
    
    /**
     * 初始化事件監聽器
     */
    initEventListeners() {
        // 標籤切換事件
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const mode = tab.dataset.mode;
                this.switchMode(mode);
            });
        });
        
        // Hex 輸入事件
        if (this.hexInput) {
            this.hexInput.addEventListener('input', this.handleHexInput.bind(this));
            this.hexInput.addEventListener('blur', this.validateHexInput.bind(this));
        }
        
        // RGB 輸入事件
        if (this.rInput) {
            this.rInput.addEventListener('input', this.handleRgbInput.bind(this));
        }
        if (this.gInput) {
            this.gInput.addEventListener('input', this.handleRgbInput.bind(this));
        }
        if (this.bInput) {
            this.bInput.addEventListener('input', this.handleRgbInput.bind(this));
        }
        
        // HSV 輸入事件
        if (this.hInput) {
            this.hInput.addEventListener('input', this.handleHsvInput.bind(this));
        }
        if (this.sInput) {
            this.sInput.addEventListener('input', this.handleHsvInput.bind(this));
        }
        if (this.vInput) {
            this.vInput.addEventListener('input', this.handleHsvInput.bind(this));
        }
        
        // 鍵盤事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
    
    /**
     * 切換顯示模式
     * @param {string} mode - 模式名稱
     */
    switchMode(mode) {
        this.currentMode = mode;
        
        // 更新標籤狀態
        this.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.mode === mode);
        });
        
        // 顯示對應的輸入區域
        if (this.hexInput) {
            this.hexInput.style.display = mode === 'hex' ? 'block' : 'none';
        }
        if (this.rgbValues) {
            this.rgbValues.style.display = mode === 'rgb' ? 'flex' : 'none';
        }
        if (this.hsvValues) {
            this.hsvValues.style.display = mode === 'hsv' ? 'flex' : 'none';
        }
    }
    
    /**
     * 處理 Hex 輸入
     */
    handleHexInput(event) {
        const hex = event.target.value;
        
        // 即時驗證和格式化
        if (this.isValidHex(hex)) {
            this.colorPicker.setFromHex(hex);
        }
    }
    
    /**
     * 驗證 Hex 輸入
     */
    validateHexInput(event) {
        let hex = event.target.value.trim();
        
        // 添加 # 前綴
        if (!hex.startsWith('#')) {
            hex = '#' + hex;
        }
        
        // 驗證格式
        if (this.isValidHex(hex)) {
            event.target.value = hex.toUpperCase();
            this.colorPicker.setFromHex(hex);
        } else {
            // 恢復原值
            const currentColor = this.colorPicker.getCurrentColor();
            event.target.value = currentColor.hex;
        }
    }
    
    /**
     * 處理 RGB 輸入
     */
    handleRgbInput(event) {
        const r = parseInt(this.rInput.value) || 0;
        const g = parseInt(this.gInput.value) || 0;
        const b = parseInt(this.bInput.value) || 0;
        
        // 限制範圍
        const clampedR = Math.max(0, Math.min(255, r));
        const clampedG = Math.max(0, Math.min(255, g));
        const clampedB = Math.max(0, Math.min(255, b));
        
        // 更新輸入框
        this.rInput.value = clampedR;
        this.gInput.value = clampedG;
        this.bInput.value = clampedB;
        
        // 轉換為 HSV 並更新色彩選擇器
        const hsv = this.rgbToHsv(clampedR, clampedG, clampedB);
        this.colorPicker.setHue(hsv.h);
        this.colorPicker.setSaturation(hsv.s);
        this.colorPicker.setValue(hsv.v);
    }
    
    /**
     * 處理 HSV 輸入
     */
    handleHsvInput(event) {
        const h = parseFloat(this.hInput.value) || 0;
        const s = parseFloat(this.sInput.value) || 0;
        const v = parseFloat(this.vInput.value) || 0;
        
        // 限制範圍
        const clampedH = Math.max(0, Math.min(360, h));
        const clampedS = Math.max(0, Math.min(100, s));
        const clampedV = Math.max(0, Math.min(100, v));
        
        // 更新輸入框
        this.hInput.value = clampedH;
        this.sInput.value = clampedS;
        this.vInput.value = clampedV;
        
        // 更新色彩選擇器
        this.colorPicker.setHue(clampedH);
        this.colorPicker.setSaturation(clampedS);
        this.colorPicker.setValue(clampedV);
    }
    
    /**
     * 處理鍵盤事件
     */
    handleKeyDown(event) {
        // Enter 鍵確認輸入
        if (event.key === 'Enter') {
            const activeElement = document.activeElement;
            
            if (activeElement === this.hexInput) {
                this.validateHexInput({ target: this.hexInput });
            } else if ([this.rInput, this.gInput, this.bInput].includes(activeElement)) {
                this.handleRgbInput(event);
            } else if ([this.hInput, this.sInput, this.vInput].includes(activeElement)) {
                this.handleHsvInput(event);
            }
        }
        
        // Escape 鍵取消輸入
        if (event.key === 'Escape') {
            const activeElement = document.activeElement;
            if (activeElement && activeElement.blur) {
                activeElement.blur();
            }
        }
    }
    
    /**
     * 更新所有數值顯示
     * @param {Object} color - 顏色物件
     */
    updateDisplay(color) {
        // 更新 Hex 值
        if (this.hexInput) {
            this.hexInput.value = color.hex;
        }
        
        // 更新 RGB 值
        if (this.rInput) this.rInput.value = Math.round(color.rgb.r);
        if (this.gInput) this.gInput.value = Math.round(color.rgb.g);
        if (this.bInput) this.bInput.value = Math.round(color.rgb.b);
        
        // 更新 HSV 值
        if (this.hInput) this.hInput.value = Math.round(color.hsv.h);
        if (this.sInput) this.sInput.value = Math.round(color.hsv.s);
        if (this.vInput) this.vInput.value = Math.round(color.hsv.v);
    }
    
    /**
     * 驗證 Hex 格式
     * @param {string} hex - Hex 字串
     */
    isValidHex(hex) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
    }
    
    /**
     * RGB 轉 HSV
     */
    rgbToHsv(r, g, b) {
        r = r / 255;
        g = g / 255;
        b = b / 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const diff = max - min;
        
        let h = 0;
        if (diff !== 0) {
            if (max === r) {
                h = ((g - b) / diff) % 6;
            } else if (max === g) {
                h = (b - r) / diff + 2;
            } else {
                h = (r - g) / diff + 4;
            }
        }
        h = Math.round(h * 60);
        if (h < 0) h += 360;
        
        const s = max === 0 ? 0 : Math.round((diff / max) * 100);
        const v = Math.round(max * 100);
        
        return { h, s, v };
    }
    
    /**
     * 複製顏色值到剪貼簿
     * @param {string} format - 格式 (hex, rgb, hsv)
     */
    async copyToClipboard(format = 'hex') {
        const color = this.colorPicker.getCurrentColor();
        let text = '';
        
        switch (format) {
            case 'hex':
                text = color.hex;
                break;
            case 'rgb':
                text = `rgb(${Math.round(color.rgb.r)}, ${Math.round(color.rgb.g)}, ${Math.round(color.rgb.b)})`;
                break;
            case 'hsv':
                text = `hsv(${Math.round(color.hsv.h)}, ${Math.round(color.hsv.s)}%, ${Math.round(color.hsv.v)}%)`;
                break;
        }
        
        try {
            await navigator.clipboard.writeText(text);
            this.showCopyFeedback(format);
        } catch (error) {
            console.error('複製失敗:', error);
        }
    }
    
    /**
     * 顯示複製反饋
     */
    showCopyFeedback(format) {
        // 創建臨時提示
        const feedback = document.createElement('div');
        feedback.textContent = `${format.toUpperCase()} 已複製到剪貼簿`;
        feedback.style.position = 'fixed';
        feedback.style.top = '20px';
        feedback.style.left = '50%';
        feedback.style.transform = 'translateX(-50%)';
        feedback.style.background = 'rgba(0, 0, 0, 0.8)';
        feedback.style.color = '#ffffff';
        feedback.style.padding = '10px 20px';
        feedback.style.borderRadius = '5px';
        feedback.style.zIndex = '1000';
        feedback.style.fontSize = '14px';
        
        document.body.appendChild(feedback);
        
        // 3秒後移除
        setTimeout(() => {
            document.body.removeChild(feedback);
        }, 3000);
    }
    
    /**
     * 獲取當前模式
     */
    getCurrentMode() {
        return this.currentMode;
    }
    
    /**
     * 設定當前模式
     * @param {string} mode - 模式名稱
     */
    setCurrentMode(mode) {
        this.switchMode(mode);
    }
}

export default ColorValueDisplay;
