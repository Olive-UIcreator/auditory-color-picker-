/**
 * HSV 色彩選擇器元件
 * 負責色彩計算、轉換和 HSV 方框的互動邏輯
 */

class HSVColorPicker {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.hue = 0; // 色相 (0-360)
        this.saturation = 100; // 飽和度 (0-100)
        this.value = 100; // 明度 (0-100)
        this.isDragging = false;
        
        this.hsvSquare = document.getElementById('hsvSquare');
        this.hsvSelector = document.getElementById('hsvSelector');
        this.selectedColor = document.getElementById('selectedColor');
        
        this.initEventListeners();
        this.updateDisplay();
    }
    
    /**
     * 初始化事件監聽器
     */
    initEventListeners() {
        // HSV 方框滑鼠事件
        this.hsvSquare.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // 觸控事件支援
        this.hsvSquare.addEventListener('touchstart', this.handleTouchStart.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }
    
    /**
     * 處理滑鼠按下事件
     */
    handleMouseDown(event) {
        event.preventDefault();
        this.isDragging = true;
        this.hsvSquare.classList.add('dragging');
        
        const rect = this.hsvSquare.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        
        this.updateColorFromPosition(x, y);
        this.audioEngine.startSound(x, y);
    }
    
    /**
     * 處理滑鼠移動事件
     */
    handleMouseMove(event) {
        if (!this.isDragging) return;
        
        const rect = this.hsvSquare.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        
        this.updateColorFromPosition(x, y);
        this.audioEngine.updateSound(x, y);
    }
    
    /**
     * 處理滑鼠放開事件
     */
    handleMouseUp(event) {
        if (this.isDragging) {
            this.isDragging = false;
            this.hsvSquare.classList.remove('dragging');
            this.audioEngine.stopSound();
        }
    }
    
    /**
     * 處理觸控開始事件
     */
    handleTouchStart(event) {
        event.preventDefault();
        this.isDragging = true;
        this.hsvSquare.classList.add('dragging');
        
        const rect = this.hsvSquare.getBoundingClientRect();
        const touch = event.touches[0];
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;
        
        this.updateColorFromPosition(x, y);
        this.audioEngine.startSound(x, y);
    }
    
    /**
     * 處理觸控移動事件
     */
    handleTouchMove(event) {
        if (!this.isDragging) return;
        event.preventDefault();
        
        const rect = this.hsvSquare.getBoundingClientRect();
        const touch = event.touches[0];
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;
        
        this.updateColorFromPosition(x, y);
        this.audioEngine.updateSound(x, y);
    }
    
    /**
     * 處理觸控結束事件
     */
    handleTouchEnd(event) {
        if (this.isDragging) {
            this.isDragging = false;
            this.hsvSquare.classList.remove('dragging');
            this.audioEngine.stopSound();
        }
    }
    
    /**
     * 根據位置更新顏色
     * @param {number} x - X 座標 (0-1)
     * @param {number} y - Y 座標 (0-1)
     */
    updateColorFromPosition(x, y) {
        // 限制座標範圍
        x = Math.max(0, Math.min(1, x));
        y = Math.max(0, Math.min(1, y));
        
        // 更新飽和度和明度
        this.saturation = x * 100;
        this.value = (1 - y) * 100;
        
        // 更新選擇器位置
        this.updateSelectorPosition(x, y);
        
        // 更新顯示
        this.updateDisplay();
        
        // 更新背景顏色
        this.updateBackgroundColor();
    }
    
    /**
     * 更新選擇器位置
     * @param {number} x - X 座標 (0-1)
     * @param {number} y - Y 座標 (0-1)
     */
    updateSelectorPosition(x, y) {
        const rect = this.hsvSquare.getBoundingClientRect();
        const selectorX = x * rect.width;
        const selectorY = y * rect.height;
        
        this.hsvSelector.style.left = `${selectorX}px`;
        this.hsvSelector.style.top = `${selectorY}px`;
    }
    
    /**
     * 更新 HSV 方框的背景漸變
     */
    updateHSVSquareBackground() {
        // 添加調試信息
        console.log('更新HSV方框背景，當前色相:', this.hue);
        
        // 修復HSV方框背景漸變
        // 使用單一漸變來實現HSV效果，避免blend mode問題
        const hueColor = `hsl(${this.hue}, 100%, 50%)`;
        
        // 創建複合背景：飽和度漸變（水平）+ 明度漸變（垂直）
        this.hsvSquare.style.background = `
            linear-gradient(to bottom, 
                ${hueColor} 0%, 
                black 100%
            ),
            linear-gradient(to right, 
                white 0%, 
                ${hueColor} 100%
            )
        `;
        this.hsvSquare.style.backgroundBlendMode = 'multiply';
        this.hsvSquare.style.backgroundSize = '100% 100%, 100% 100%';
        
        // 強制重繪
        this.hsvSquare.style.display = 'none';
        this.hsvSquare.offsetHeight; // 觸發重排
        this.hsvSquare.style.display = '';
        
        console.log('HSV方框背景已更新，色相:', this.hue, '顏色:', hueColor);
    }
    
    /**
     * 更新顯示
     */
    updateDisplay() {
        // 更新選定顏色顯示
        const rgb = this.hsvToRgb(this.hue, this.saturation, this.value);
        const hex = this.rgbToHex(rgb.r, rgb.g, rgb.b);
        
        this.selectedColor.style.backgroundColor = hex;
        
        // 更新數值顯示
        this.updateValueDisplays(rgb, hex);
        
        // 更新 HSV 方框背景
        this.updateHSVSquareBackground();
    }
    
    /**
     * 更新數值顯示
     */
    updateValueDisplays(rgb, hex) {
        // 更新 Hex 值
        const hexInput = document.getElementById('hexValue');
        if (hexInput) {
            hexInput.value = hex.toUpperCase();
        }
        
        // 更新 RGB 值
        const rInput = document.getElementById('rValue');
        const gInput = document.getElementById('gValue');
        const bInput = document.getElementById('bValue');
        
        if (rInput) rInput.value = Math.round(rgb.r);
        if (gInput) gInput.value = Math.round(rgb.g);
        if (bInput) bInput.value = Math.round(rgb.b);
        
        // 更新 HSV 值
        const hInput = document.getElementById('hValue');
        const sInput = document.getElementById('sValue');
        const vInput = document.getElementById('vValue');
        
        if (hInput) hInput.value = Math.round(this.hue);
        if (sInput) sInput.value = Math.round(this.saturation);
        if (vInput) vInput.value = Math.round(this.value);
    }
    
    /**
     * 更新背景顏色
     */
    updateBackgroundColor() {
        const rgb = this.hsvToRgb(this.hue, this.saturation, this.value);
        const hex = this.rgbToHex(rgb.r, rgb.g, rgb.b);
        
        // 計算較暗的背景色
        const darkRgb = {
            r: Math.max(0, rgb.r - 50),
            g: Math.max(0, rgb.g - 50),
            b: Math.max(0, rgb.b - 50)
        };
        const darkHex = this.rgbToHex(darkRgb.r, darkRgb.g, darkRgb.b);
        
        document.body.style.backgroundColor = darkHex;
    }
    
    /**
     * 設定色相
     * @param {number} hue - 色相值 (0-360)
     */
    setHue(hue) {
        console.log(`HSVColorPicker.setHue 被調用，新色相值: ${hue}`);
        this.hue = Math.max(0, Math.min(360, hue));
        console.log(`HSVColorPicker 當前色相值: ${this.hue}`);
        this.updateDisplay();
    }
    
    /**
     * 設定飽和度
     * @param {number} saturation - 飽和度值 (0-100)
     */
    setSaturation(saturation) {
        this.saturation = Math.max(0, Math.min(100, saturation));
        this.updateDisplay();
    }
    
    /**
     * 設定明度
     * @param {number} value - 明度值 (0-100)
     */
    setValue(value) {
        this.value = Math.max(0, Math.min(100, value));
        this.updateDisplay();
    }
    
    /**
     * 從 Hex 值設定顏色
     * @param {string} hex - Hex 顏色值
     */
    setFromHex(hex) {
        const rgb = this.hexToRgb(hex);
        if (rgb) {
            const hsv = this.rgbToHsv(rgb.r, rgb.g, rgb.b);
            this.hue = hsv.h;
            this.saturation = hsv.s;
            this.value = hsv.v;
            
            // 更新選擇器位置
            const x = this.saturation / 100;
            const y = 1 - (this.value / 100);
            this.updateSelectorPosition(x, y);
            
            this.updateDisplay();
        }
    }
    
    /**
     * HSV 轉 RGB
     */
    hsvToRgb(h, s, v) {
        h = h / 360;
        s = s / 100;
        v = v / 100;
        
        const c = v * s;
        const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
        const m = v - c;
        
        let r, g, b;
        
        if (h < 1/6) {
            r = c; g = x; b = 0;
        } else if (h < 2/6) {
            r = x; g = c; b = 0;
        } else if (h < 3/6) {
            r = 0; g = c; b = x;
        } else if (h < 4/6) {
            r = 0; g = x; b = c;
        } else if (h < 5/6) {
            r = x; g = 0; b = c;
        } else {
            r = c; g = 0; b = x;
        }
        
        return {
            r: Math.round((r + m) * 255),
            g: Math.round((g + m) * 255),
            b: Math.round((b + m) * 255)
        };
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
     * RGB 轉 Hex
     */
    rgbToHex(r, g, b) {
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }
    
    /**
     * Hex 轉 RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    /**
     * HSL 轉 RGB (用於色相環)
     */
    hslToRgb(h, s, l) {
        h = h / 360;
        s = s / 100;
        l = l / 100;
        
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
        const m = l - c / 2;
        
        let r, g, b;
        
        if (h < 1/6) {
            r = c; g = x; b = 0;
        } else if (h < 2/6) {
            r = x; g = c; b = 0;
        } else if (h < 3/6) {
            r = 0; g = c; b = x;
        } else if (h < 4/6) {
            r = 0; g = x; b = c;
        } else if (h < 5/6) {
            r = x; g = 0; b = c;
        } else {
            r = c; g = 0; b = x;
        }
        
        return {
            r: Math.round((r + m) * 255),
            g: Math.round((g + m) * 255),
            b: Math.round((b + m) * 255)
        };
    }
    
    /**
     * 獲取當前顏色值
     */
    getCurrentColor() {
        const rgb = this.hsvToRgb(this.hue, this.saturation, this.value);
        return {
            hex: this.rgbToHex(rgb.r, rgb.g, rgb.b),
            rgb: rgb,
            hsv: { h: this.hue, s: this.saturation, v: this.value }
        };
    }
}

export default HSVColorPicker;
