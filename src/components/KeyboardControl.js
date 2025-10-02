/**
 * 鍵盤控制元件 - 負責鍵盤彈奏功能的UI顯示和控制
 * 參考 Ableton Learning Synths 的鍵盤介面設計
 */

class KeyboardControl {
    constructor(keyboardController) {
        this.keyboardController = keyboardController;
        this.container = null;
        this.isExpanded = false;
        
        this.init();
    }
    
    /**
     * 初始化鍵盤控制元件
     */
    init() {
        this.createKeyboardUI();
        this.bindEvents();
    }
    
    /**
     * 創建鍵盤UI
     */
    createKeyboardUI() {
        // 創建鍵盤控制容器
        this.container = document.createElement('div');
        this.container.className = 'keyboard-control';
        this.container.innerHTML = `
            <div class="keyboard-section">
                <div class="section-header">
                    <h3>Keyboard</h3>
                    <button id="keyboardToggle" class="toggle-button">
                        <span>−</span>
                    </button>
                </div>
                <div class="keyboard-content" id="keyboardContent">
                    <div class="keyboard-instruction">
                        <p>You can play this synth by pressing the letter and number keys on your computer keyboard.</p>
                    </div>
                    <div class="keyboard-layout">
                        <div class="keyboard-row">
                            <div class="key-group">
                                <span class="key-label">Numbers (1-7)</span>
                                <div class="key-row">
                                    <div class="key" data-key="1" data-note="C" data-octave="0">1</div>
                                    <div class="key" data-key="2" data-note="D" data-octave="0">2</div>
                                    <div class="key" data-key="3" data-note="E" data-octave="0">3</div>
                                    <div class="key" data-key="4" data-note="F" data-octave="0">4</div>
                                    <div class="key" data-key="5" data-note="G" data-octave="0">5</div>
                                    <div class="key" data-key="6" data-note="A" data-octave="0">6</div>
                                    <div class="key" data-key="7" data-note="B" data-octave="0">7</div>
                                </div>
                            </div>
                        </div>
                        <div class="keyboard-row">
                            <div class="key-group">
                                <span class="key-label">Letters (Q-U)</span>
                                <div class="key-row">
                                    <div class="key" data-key="q" data-note="C" data-octave="1">Q</div>
                                    <div class="key" data-key="w" data-note="D" data-octave="1">W</div>
                                    <div class="key" data-key="e" data-note="E" data-octave="1">E</div>
                                    <div class="key" data-key="r" data-note="F" data-octave="1">R</div>
                                    <div class="key" data-key="t" data-note="G" data-octave="1">T</div>
                                    <div class="key" data-key="y" data-note="A" data-octave="1">Y</div>
                                    <div class="key" data-key="u" data-note="B" data-octave="1">U</div>
                                </div>
                            </div>
                        </div>
                        <div class="keyboard-row">
                            <div class="key-group">
                                <span class="key-label">Letters (A-J)</span>
                                <div class="key-row">
                                    <div class="key" data-key="a" data-note="C" data-octave="-1">A</div>
                                    <div class="key" data-key="s" data-note="D" data-octave="-1">S</div>
                                    <div class="key" data-key="d" data-note="E" data-octave="-1">D</div>
                                    <div class="key" data-key="f" data-note="F" data-octave="-1">F</div>
                                    <div class="key" data-key="g" data-note="G" data-octave="-1">G</div>
                                    <div class="key" data-key="h" data-note="A" data-octave="-1">H</div>
                                    <div class="key" data-key="j" data-note="B" data-octave="-1">J</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="active-notes" id="activeNotes">
                        Press keyboard keys to play notes
                    </div>
                </div>
            </div>
        `;
        
        // 將鍵盤控制添加到頁面
        const app = document.getElementById('app');
        app.appendChild(this.container);
        
        // 添加樣式
        this.addStyles();
    }
    
    /**
     * 添加樣式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .keyboard-control {
                position: fixed;
                bottom: 20px;
                left: 20px;
                background: rgba(255, 255, 255, 0.95);
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(10px);
                z-index: 100;
                min-width: 200px;
                max-width: 300px;
            }
            
            .keyboard-section {
                display: flex;
                flex-direction: column;
            }
            
            .section-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 12px;
                border-bottom: 1px solid #eee;
            }
            
            .section-header h3 {
                margin: 0;
                color: #333;
                font-size: 14px;
                font-weight: 600;
            }
            
            .toggle-button {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                border: 1px solid #ddd;
                background: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }
            
            .toggle-button:hover {
                background: #f5f5f5;
                border-color: #999;
            }
            
            .keyboard-content {
                padding: 8px;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            
            .keyboard-content.collapsed {
                display: none;
            }
            
            .keyboard-instruction {
                background: #f8f9fa;
                padding: 8px;
                border-radius: 6px;
                border-left: 3px solid #007bff;
            }
            
            .keyboard-instruction p {
                margin: 0;
                font-size: 11px;
                color: #666;
                line-height: 1.3;
            }
            
            .keyboard-layout {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .keyboard-row {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            
            .key-group {
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            
            .key-label {
                font-size: 10px;
                color: #888;
                font-weight: 500;
            }
            
            .key-row {
                display: flex;
                gap: 3px;
            }
            
            .key {
                width: 24px;
                height: 24px;
                border: 1px solid #ddd;
                border-radius: 4px;
                background: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                font-weight: 600;
                color: #333;
                cursor: pointer;
                transition: all 0.1s ease;
                user-select: none;
            }
            
            .key:hover {
                background: #f0f0f0;
                border-color: #999;
            }
            
            .key.pressed {
                background: #007bff;
                color: white;
                border-color: #0056b3;
                transform: scale(0.95);
            }
            
            
            .active-notes {
                background: #f8f9fa;
                padding: 6px;
                border-radius: 4px;
                font-size: 10px;
                color: #666;
                text-align: center;
                min-height: 16px;
            }
            
            @media (max-width: 768px) {
                .keyboard-control {
                    left: 10px;
                    right: 10px;
                    bottom: 10px;
                    max-width: none;
                }
                
                .key {
                    width: 30px;
                    height: 30px;
                    font-size: 12px;
                }
                
                .special-key {
                    height: 40px;
                    font-size: 11px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
    
    /**
     * 綁定事件
     */
    bindEvents() {
        const toggleButton = document.getElementById('keyboardToggle');
        const keyboardContent = document.getElementById('keyboardContent');
        
        // 切換展開/收起
        toggleButton.addEventListener('click', () => {
            this.toggleExpanded();
        });
        
        // 鍵盤視覺回饋
        document.addEventListener('keydown', (event) => {
            this.updateKeyVisualFeedback(event.key.toLowerCase(), true);
        });
        
        document.addEventListener('keyup', (event) => {
            this.updateKeyVisualFeedback(event.key.toLowerCase(), false);
        });
        
        // 監聽鍵盤控制器狀態
        setInterval(() => {
            this.updateActiveNotesDisplay();
        }, 100);
    }
    
    /**
     * 切換展開狀態
     */
    toggleExpanded() {
        this.isExpanded = !this.isExpanded;
        const keyboardContent = document.getElementById('keyboardContent');
        const toggleButton = document.getElementById('keyboardToggle');
        
        if (this.isExpanded) {
            keyboardContent.classList.remove('collapsed');
            toggleButton.querySelector('span').textContent = '−';
        } else {
            keyboardContent.classList.add('collapsed');
            toggleButton.querySelector('span').textContent = '+';
        }
    }
    
    /**
     * 更新按鍵視覺回饋
     */
    updateKeyVisualFeedback(key, isPressed) {
        const keyElement = document.querySelector(`[data-key="${key}"]`);
        if (keyElement) {
            if (isPressed) {
                keyElement.classList.add('pressed');
            } else {
                keyElement.classList.remove('pressed');
            }
        }
    }
    
    /**
     * 更新當前播放音符顯示
     */
    updateActiveNotesDisplay() {
        const activeNotesDisplay = document.getElementById('activeNotes');
        if (!activeNotesDisplay) return;
        
        const state = this.keyboardController.getKeyboardState();
        
        if (state.activeNotes > 0) {
            // 這裡可以顯示更詳細的資訊
            activeNotesDisplay.textContent = `${state.activeNotes} note(s) playing`;
        } else {
            activeNotesDisplay.textContent = 'Press keyboard keys to play notes';
        }
    }
    
    /**
     * 設定鍵盤控制啟用狀態
     */
    setEnabled(enabled) {
        this.keyboardController.setEnabled(enabled);
        
        const keyboardContent = document.getElementById('keyboardContent');
        if (enabled) {
            keyboardContent.style.opacity = '1';
        } else {
            keyboardContent.style.opacity = '0.5';
        }
    }
}

export default KeyboardControl;
