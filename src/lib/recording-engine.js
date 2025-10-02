/**
 * 錄音引擎 - 負責音頻錄製和匯出功能
 * 參考 Ableton Learning Synths 的錄音功能設計
 */

class RecordingEngine {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.audioContext = null;
        this.recorder = null;
        this.recordingChunks = [];
        this.isRecording = false;
        this.recordingStartTime = 0;
        this.maxRecordingDuration = null; // 移除最大錄音時長限制
        this.recordingTimer = null;
        this.recordingDestination = null; // 錄音目標節點
        
        this.initRecordingEngine();
    }
    
    /**
     * 初始化錄音引擎
     */
    async initRecordingEngine() {
        try {
            // 獲取音頻引擎的 AudioContext
            this.audioContext = this.audioEngine.audioContext;
            
            // 檢查瀏覽器是否支援 MediaRecorder
            if (!window.MediaRecorder) {
                throw new Error('瀏覽器不支援 MediaRecorder API');
            }
            
            console.log('錄音引擎初始化成功');
        } catch (error) {
            console.error('錄音引擎初始化失敗:', error);
        }
    }
    
    /**
     * 開始錄音
     */
    async startRecording() {
        if (this.isRecording) return;
        
        try {
            // 創建 MediaStreamDestination 來捕獲音頻
            this.recordingDestination = this.audioContext.createMediaStreamDestination();
            
            // 設置音頻引擎的錄音目標
            this.audioEngine.setRecordingDestination(this.recordingDestination);
            
            // 創建 MediaRecorder - 嘗試使用WAV格式
            let mimeType = 'audio/wav';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                // 如果不支援WAV，嘗試其他格式
                if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                    mimeType = 'audio/webm;codecs=opus';
                } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
                    mimeType = 'audio/mp4';
                } else {
                    mimeType = 'audio/webm';
                }
            }
            
            this.recorder = new MediaRecorder(this.recordingDestination.stream, {
                mimeType: mimeType
            });
            
            this.recordingChunks = [];
            
            // 監聽錄音數據
            this.recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordingChunks.push(event.data);
                }
            };
            
            // 開始錄音
            this.recorder.start(100); // 每100ms收集一次數據
            this.isRecording = true;
            this.recordingStartTime = Date.now();
            
            // 啟動錄音計時器
            this.startRecordingTimer();
            
            console.log('開始錄音');
            
        } catch (error) {
            console.error('開始錄音失敗:', error);
            this.showRecordingError('錄音功能啟動失敗');
        }
    }
    
    /**
     * 停止錄音
     */
    stopRecording() {
        if (!this.isRecording || !this.recorder) return;
        
        try {
            this.recorder.stop();
            this.isRecording = false;
            
            // 停止計時器
            if (this.recordingTimer) {
                clearInterval(this.recordingTimer);
                this.recordingTimer = null;
            }
            
            // 清除音頻引擎的錄音目標
            this.audioEngine.clearRecordingDestination();
            
            console.log('停止錄音');
            
        } catch (error) {
            console.error('停止錄音失敗:', error);
        }
    }
    
    /**
     * 啟動錄音計時器
     */
    startRecordingTimer() {
        this.recordingTimer = setInterval(() => {
            const elapsed = (Date.now() - this.recordingStartTime) / 1000;
            
            // 更新UI顯示
            this.updateRecordingTimeDisplay(elapsed);
            
            // 移除最大錄音時長檢查
        }, 100);
    }
    
    /**
     * 更新錄音時間顯示
     */
    updateRecordingTimeDisplay(elapsed) {
        const timeDisplay = document.getElementById('recordingTime');
        if (timeDisplay) {
            const minutes = Math.floor(elapsed / 60);
            const seconds = Math.floor(elapsed % 60);
            const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            timeDisplay.textContent = formattedTime;
        }
    }
    
    /**
     * 匯出錄音檔案
     */
    async exportRecording() {
        if (this.recordingChunks.length === 0) {
            this.showRecordingMessage('沒有錄音內容可匯出');
            return;
        }
        
        try {
            // 創建 Blob
            const blob = new Blob(this.recordingChunks, { type: this.recorder.mimeType });
            
            // 如果錄音格式不是WAV，嘗試轉換為WAV
            if (!this.recorder.mimeType.includes('wav')) {
                const wavBlob = await this.convertToWAV(blob);
                this.downloadFile(wavBlob, 'wav');
            } else {
                this.downloadFile(blob, 'wav');
            }
            
            console.log('錄音檔案已匯出');
            // 移除下載通知，讓瀏覽器原生下載動畫處理
            
        } catch (error) {
            console.error('匯出錄音失敗:', error);
            this.showRecordingError('匯出錄音失敗');
        }
    }
    
    /**
     * 將音頻Blob轉換為WAV格式
     */
    async convertToWAV(audioBlob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async () => {
                try {
                    const arrayBuffer = reader.result;
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
                    
                    // 轉換為WAV格式
                    const wavBlob = this.audioBufferToWav(audioBuffer);
                    resolve(wavBlob);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(audioBlob);
        });
    }
    
    /**
     * 將AudioBuffer轉換為WAV Blob
     */
    audioBufferToWav(buffer) {
        const length = buffer.length;
        const sampleRate = buffer.sampleRate;
        const numberOfChannels = buffer.numberOfChannels;
        const arrayBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
        const view = new DataView(arrayBuffer);
        
        // WAV檔案頭
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length * numberOfChannels * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numberOfChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * numberOfChannels * 2, true);
        view.setUint16(32, numberOfChannels * 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length * numberOfChannels * 2, true);
        
        // 寫入音頻數據
        let offset = 44;
        for (let i = 0; i < length; i++) {
            for (let channel = 0; channel < numberOfChannels; channel++) {
                const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
                view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
                offset += 2;
            }
        }
        
        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }
    
    /**
     * 下載檔案
     */
    downloadFile(blob, extension) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `synth-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.${extension}`;
        
        // 觸發下載
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // 清理 URL
        URL.revokeObjectURL(url);
    }
    
    /**
     * 清除錄音
     */
    clearRecording() {
        this.recordingChunks = [];
        this.stopRecording();
        
        // 重置時間顯示
        const timeDisplay = document.getElementById('recordingTime');
        if (timeDisplay) {
            timeDisplay.textContent = '0:00';
        }
        
        console.log('錄音已清除');
    }
    
    /**
     * 顯示錄音訊息
     */
    showRecordingMessage(message) {
        this.showNotification(message, 'info');
    }
    
    /**
     * 顯示錄音錯誤
     */
    showRecordingError(message) {
        this.showNotification(message, 'error');
    }
    
    /**
     * 顯示通知
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `recording-notification ${type}`;
        notification.textContent = message;
        
        // 添加樣式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '10px 15px',
            borderRadius: '5px',
            color: '#fff',
            fontSize: '14px',
            zIndex: '1000',
            opacity: '0',
            transform: 'translateX(100%)',
            transition: 'all 0.3s ease'
        });
        
        // 根據類型設定背景色
        if (type === 'error') {
            notification.style.backgroundColor = 'rgba(255, 0, 0, 0.8)';
        } else {
            notification.style.backgroundColor = 'rgba(0, 150, 0, 0.8)';
        }
        
        document.body.appendChild(notification);
        
        // 動畫顯示
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // 3秒後自動移除
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }
    
    /**
     * 連接音頻節點到錄音目標
     * @param {AudioNode} audioNode - 要連接的音頻節點
     */
    connectAudioNode(audioNode) {
        if (this.recordingDestination && audioNode) {
            audioNode.connect(this.recordingDestination);
        }
    }
    
    /**
     * 獲取錄音狀態
     */
    getRecordingState() {
        return {
            isRecording: this.isRecording,
            recordingDuration: this.isRecording ? (Date.now() - this.recordingStartTime) / 1000 : 0,
            hasRecording: this.recordingChunks.length > 0,
            maxDuration: null
        };
    }
    
    /**
     * 切換錄音狀態
     */
    toggleRecording() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }
}

export default RecordingEngine;
