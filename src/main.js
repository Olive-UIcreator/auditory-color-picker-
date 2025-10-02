/**
 * 主程式 - 聲音色彩選擇器應用程式
 * 負責初始化和管理所有元件
 */

import AudioEngine from './lib/audio-engine.js';
import HSVColorPicker from './components/HSVColorPicker.js';
import HueRing from './components/HueRing.js';
import ColorValueDisplay from './components/ColorValueDisplay.js';
import RecordingEngine from './lib/recording-engine.js';
import KeyboardController from './lib/keyboard-controller.js';
import RecordingControl from './components/RecordingControl.js';
import KeyboardControl from './components/KeyboardControl.js';

class AuditoryColorPickerApp {
    constructor() {
        this.audioEngine = null;
        this.colorPicker = null;
        this.hueRing = null;
        this.colorValueDisplay = null;
        this.recordingEngine = null;
        this.keyboardController = null;
        this.recordingControl = null;
        this.keyboardControl = null;
        
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * 初始化應用程式
     */
    async init() {
        try {
            console.log('正在初始化聲音色彩選擇器...');
            
            // 等待 DOM 載入完成
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }
            
            // 初始化音頻引擎
            this.audioEngine = new AudioEngine();
            
            // 初始化錄音引擎
            this.recordingEngine = new RecordingEngine(this.audioEngine);
            
            // 初始化鍵盤控制器
            this.keyboardController = new KeyboardController(this.audioEngine);
            
            // 建立錄音引擎和鍵盤控制器的連接
            this.keyboardController.setRecordingEngine(this.recordingEngine);
            
            // 初始化色彩選擇器
            this.colorPicker = new HSVColorPicker(this.audioEngine);
            
            // 初始化色相環
            this.hueRing = new HueRing(this.audioEngine, this.colorPicker);
            
            // 初始化數值顯示
            this.colorValueDisplay = new ColorValueDisplay(this.colorPicker);
            
            // 初始化錄音控制UI
            this.recordingControl = new RecordingControl(this.recordingEngine);
            
            // 初始化鍵盤控制UI
            this.keyboardControl = new KeyboardControl(this.keyboardController);
            
            // 設定元件間的關聯
            this.setupComponentConnections();
            
            // 初始化完成
            this.isInitialized = true;
            console.log('聲音色彩選擇器初始化完成！');
            
            // 歡迎訊息已移除
            
        } catch (error) {
            console.error('初始化失敗:', error);
            this.showErrorMessage('應用程式初始化失敗，請重新整理頁面。');
        }
    }
    
    /**
     * 設定元件間的關聯
     */
    setupComponentConnections() {
        // 當色彩選擇器更新時，同步更新數值顯示
        const originalUpdateDisplay = this.colorPicker.updateDisplay.bind(this.colorPicker);
        this.colorPicker.updateDisplay = () => {
            originalUpdateDisplay();
            if (this.colorValueDisplay) {
                const currentColor = this.colorPicker.getCurrentColor();
                this.colorValueDisplay.updateDisplay(currentColor);
            }
        };
        
        // 當色相環更新時，同步更新色彩選擇器
        const originalSetHue = this.colorPicker.setHue.bind(this.colorPicker);
        this.colorPicker.setHue = (hue) => {
            originalSetHue(hue);
            
            // 檢查是否需要切換調性 - 只有在手動拖曳HSV方框時才自動切換
            if (this.hueRing && this.colorPicker.isDragging) {
                const suggestedKey = this.hueRing.getKeyFromHue(hue);
                const currentKey = this.hueRing.getCurrentKey();
                
                // 如果建議的調性與當前不同，且差異足夠大，則切換
                const keyHue = this.hueRing.getKeyHue(suggestedKey);
                const currentKeyHue = this.hueRing.getKeyHue(currentKey);
                const hueDifference = Math.abs(hue - keyHue);
                const currentHueDifference = Math.abs(hue - currentKeyHue);
                
                // 特別處理C大調：如果色相接近0度或360度，優先選擇C調性
                const isNearC = (hue < 15 || hue > 345);
                const shouldSwitchToC = isNearC && suggestedKey === 'C';
                
                if (shouldSwitchToC || (hueDifference < currentHueDifference && hueDifference < 15)) {
                    this.hueRing.setCurrentKey(suggestedKey);
                }
            }
        };
    }
    
    // 歡迎訊息功能已移除
    
    /**
     * 顯示錯誤訊息
     */
    showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(255, 0, 0, 0.9);
                color: #ffffff;
                padding: 15px 25px;
                border-radius: 8px;
                z-index: 1000;
                font-family: Arial, sans-serif;
                text-align: center;
            ">
                <strong>錯誤：</strong> ${message}
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // 5秒後自動關閉
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 5000);
    }
    
    /**
     * 獲取應用程式狀態
     */
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            currentColor: this.colorPicker ? this.colorPicker.getCurrentColor() : null,
            currentKey: this.hueRing ? this.hueRing.getCurrentKey() : null,
            audioParams: this.audioEngine ? this.audioEngine.getCurrentAudioParams() : null,
            displayMode: this.colorValueDisplay ? this.colorValueDisplay.getCurrentMode() : null,
            recordingState: this.recordingEngine ? this.recordingEngine.getRecordingState() : null,
            keyboardState: this.keyboardController ? this.keyboardController.getKeyboardState() : null
        };
    }
    
    /**
     * 重置應用程式
     */
    reset() {
        if (this.colorPicker) {
            this.colorPicker.setHue(0);
            this.colorPicker.setSaturation(100);
            this.colorPicker.setValue(100);
        }
        
        if (this.hueRing) {
            this.hueRing.setCurrentKey('C');
        }
        
        if (this.audioEngine) {
            this.audioEngine.stopSound();
        }
        
        if (this.keyboardController) {
            this.keyboardController.stopAllNotes();
        }
        
        // 不重置錄音，保持錄音內容
        
        console.log('應用程式已重置');
    }
    
    /**
     * 切換音頻開關
     */
    toggleAudio() {
        if (this.audioEngine) {
            if (this.audioEngine.isPlaying) {
                this.audioEngine.stopSound();
            } else {
                // 使用當前色彩選擇器的位置開始發聲
                const rect = document.getElementById('hsvSquare').getBoundingClientRect();
                const selector = document.getElementById('hsvSelector');
                const x = parseFloat(selector.style.left) / rect.width;
                const y = parseFloat(selector.style.top) / rect.height;
                this.audioEngine.startSound(x, y);
            }
        }
    }
}

// 全域鍵盤快捷鍵
document.addEventListener('keydown', (event) => {
    // 只在沒有輸入框聚焦時響應
    if (document.activeElement.tagName !== 'INPUT') {
        switch (event.key.toLowerCase()) {
            case 'r':
                // R 鍵只產生鍵盤聲音，不執行其他功能
                // 鍵盤控制器會自動處理R鍵的音符播放
                break;
            case ' ':
                // 空白鍵切換音頻（如果沒有其他功能使用空白鍵）
                if (!event.shiftKey && !event.ctrlKey && !event.altKey) {
                    event.preventDefault();
                    if (window.app) {
                        window.app.toggleAudio();
                    }
                }
                break;
            case 'h':
                // H 鍵切換到 Hex 模式
                if (window.app && window.app.colorValueDisplay) {
                    window.app.colorValueDisplay.setCurrentMode('hex');
                }
                break;
            // C 和 V 鍵功能已移除
            case 'f1':
                // F1 鍵開始/停止錄音
                event.preventDefault();
                if (window.app && window.app.recordingEngine) {
                    window.app.recordingEngine.toggleRecording();
                }
                break;
            case 'f2':
                // F2 鍵匯出錄音
                event.preventDefault();
                if (window.app && window.app.recordingEngine) {
                    window.app.recordingEngine.exportRecording();
                }
                break;
            case 'f3':
                // F3 鍵清除錄音
                event.preventDefault();
                if (window.app && window.app.recordingEngine) {
                    window.app.recordingEngine.clearRecording();
                }
                break;
            case 'f4':
                // F4 鍵切換鍵盤控制
                event.preventDefault();
                if (window.app && window.app.keyboardController) {
                    const currentState = window.app.keyboardController.getKeyboardState();
                    window.app.keyboardController.setEnabled(!currentState.isEnabled);
                }
                break;
        }
    }
});

// 初始化應用程式
window.app = new AuditoryColorPickerApp();

// 導出供其他模組使用
export default AuditoryColorPickerApp;
