/**
 * 錄音控制元件 - 負責錄音功能的UI顯示和控制
 * 參考 Ableton Learning Synths 的錄音介面設計
 */

class RecordingControl {
    constructor(recordingEngine) {
        this.recordingEngine = recordingEngine;
        this.container = null;
        
        this.init();
    }
    
    /**
     * 初始化錄音控制元件
     */
    init() {
        this.createRecordingUI();
        this.bindEvents();
    }
    
    /**
     * 創建錄音UI
     */
    createRecordingUI() {
        // 創建錄音控制容器
        this.container = document.createElement('div');
        this.container.className = 'recording-control';
        this.container.innerHTML = `
            <div class="recording-section">
                <div class="section-header">
                    <h3>Record</h3>
                    <div class="recording-info">
                        <span id="recordingTime">0:00</span>
                        <button id="recordButton" class="record-button">
                            <div class="record-icon"></div>
                        </button>
                    </div>
                </div>
                <div class="recording-controls">
                    <button id="exportButton" class="export-button" disabled>
                        <span>Export</span>
                        <div class="download-icon">↓</div>
                    </button>
                    <button id="clearButton" class="clear-button" disabled>
                        <span>Clear</span>
                        <div class="clear-icon">×</div>
                    </button>
                </div>
                <div class="recording-status" id="recordingStatus">
                    <div class="status-indicator"></div>
                    <span>Ready to record</span>
                </div>
            </div>
        `;
        
        // 將錄音控制添加到頁面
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
            .recording-control {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.95);
                border-radius: 8px;
                padding: 12px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(10px);
                z-index: 100;
                min-width: 180px;
            }
            
            .recording-section {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .section-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .section-header h3 {
                margin: 0;
                color: #333;
                font-size: 14px;
                font-weight: 600;
            }
            
            .recording-info {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            
            #recordingTime {
                font-family: 'Courier New', monospace;
                font-size: 11px;
                color: #666;
                background: #f5f5f5;
                padding: 2px 4px;
                border-radius: 3px;
            }
            
            .record-button {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: none;
                background: #ff4444;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                position: relative;
            }
            
            .record-button:hover {
                transform: scale(1.05);
                box-shadow: 0 2px 10px rgba(255, 68, 68, 0.3);
            }
            
            .record-button.recording {
                background: #ff6666;
                animation: pulse 1s infinite;
            }
            
            .record-icon {
                width: 12px;
                height: 12px;
                background: white;
                border-radius: 2px;
                transition: all 0.2s ease;
            }
            
            .record-button.recording .record-icon {
                width: 6px;
                height: 6px;
                border-radius: 50%;
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
            
            .recording-controls {
                display: flex;
                gap: 6px;
            }
            
            .export-button, .clear-button {
                flex: 1;
                padding: 4px 8px;
                border: 1px solid #ddd;
                border-radius: 4px;
                background: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 3px;
                font-size: 11px;
                transition: all 0.2s ease;
            }
            
            .export-button:hover, .clear-button:hover {
                background: #f5f5f5;
                border-color: #999;
            }
            
            .export-button:disabled, .clear-button:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            
            .export-button:disabled:hover, .clear-button:disabled:hover {
                background: white;
                border-color: #ddd;
            }
            
            .download-icon, .clear-icon {
                font-size: 8px;
                font-weight: bold;
            }
            
            .recording-status {
                display: flex;
                align-items: center;
                gap: 4px;
                font-size: 10px;
                color: #666;
            }
            
            .status-indicator {
                width: 5px;
                height: 5px;
                border-radius: 50%;
                background: #4CAF50;
                transition: all 0.2s ease;
            }
            
            .status-indicator.recording {
                background: #ff4444;
                animation: blink 1s infinite;
            }
            
            @keyframes blink {
                0%, 50% { opacity: 1; }
                51%, 100% { opacity: 0.3; }
            }
        `;
        
        document.head.appendChild(style);
    }
    
    /**
     * 綁定事件
     */
    bindEvents() {
        const recordButton = document.getElementById('recordButton');
        const exportButton = document.getElementById('exportButton');
        const clearButton = document.getElementById('clearButton');
        
        // 錄音按鈕
        recordButton.addEventListener('click', () => {
            this.recordingEngine.toggleRecording();
        });
        
        // 匯出按鈕
        exportButton.addEventListener('click', () => {
            this.recordingEngine.exportRecording();
        });
        
        // 清除按鈕
        clearButton.addEventListener('click', () => {
            this.recordingEngine.clearRecording();
        });
        
        // 監聽錄音狀態變化
        setInterval(() => {
            this.updateUI();
        }, 100);
    }
    
    /**
     * 更新UI狀態
     */
    updateUI() {
        const state = this.recordingEngine.getRecordingState();
        const recordButton = document.getElementById('recordButton');
        const exportButton = document.getElementById('exportButton');
        const clearButton = document.getElementById('clearButton');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.recording-status span');
        
        // 更新錄音按鈕
        if (state.isRecording) {
            recordButton.classList.add('recording');
        } else {
            recordButton.classList.remove('recording');
        }
        
        // 更新匯出和清除按鈕
        const hasRecording = state.hasRecording;
        exportButton.disabled = !hasRecording;
        clearButton.disabled = !hasRecording;
        
        // 更新狀態指示器
        if (state.isRecording) {
            statusIndicator.classList.add('recording');
            statusText.textContent = 'Recording...';
        } else if (hasRecording) {
            statusIndicator.classList.remove('recording');
            statusText.textContent = 'Recording ready';
        } else {
            statusIndicator.classList.remove('recording');
            statusText.textContent = 'Ready to record';
        }
    }
}

export default RecordingControl;
