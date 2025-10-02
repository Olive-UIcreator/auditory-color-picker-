/**
 * 音頻引擎 - 負責聲音生成和播放
 * 實現聯覺功能：色彩與聲音的對應關係
 */

class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.oscillators = []; // 多個振盪器陣列
        this.gainNodes = []; // 對應的增益節點陣列
        this.masterGainNode = null; // 主增益節點
        this.isPlaying = false;
        this.currentKey = 'C'; // 當前選定的調性
        this.currentNote = 0; // 當前音符 (0-6)
        this.currentVolume = 0.5; // 當前音量 (0-1)
        this.currentTimbre = 0; // 當前音色 (0-1)
        
        // 12個大調的音階頻率 (以 C 大調為基準)
        this.majorScaleFrequencies = {
            'C': [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88], // C D E F G A B
            'G': [293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 554.37], // G A B C D E F#
            'D': [329.63, 369.99, 415.30, 440.00, 493.88, 554.37, 622.25], // D E F# G A B C#
            'A': [369.99, 415.30, 466.16, 493.88, 554.37, 622.25, 698.46], // A B C# D E F# G#
            'E': [415.30, 466.16, 523.25, 554.37, 622.25, 698.46, 783.99], // E F# G# A B C# D#
            'B': [466.16, 523.25, 587.33, 622.25, 698.46, 783.99, 880.00], // B C# D# E F# G# A#
            'F#': [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77], // F# G# A# B C# D# E#
            'C#': [554.37, 622.25, 698.46, 739.99, 830.61, 932.33, 1046.50], // C# D# E# F# G# A# B#
            'G#': [622.25, 698.46, 783.99, 830.61, 932.33, 1046.50, 1174.66], // G# A# B# C# D# E# F##
            'D#': [311.13, 349.23, 392.00, 415.30, 466.16, 523.25, 587.33], // D# E# F## G# A# B# C##
            'A#': [233.08, 261.63, 293.66, 311.13, 349.23, 392.00, 440.00], // A# B# C## D# E# F## G##
            'F': [349.23, 392.00, 440.00, 466.16, 523.25, 587.33, 659.25]  // F G A Bb C D E
        };
        
        this.initAudioContext();
    }
    
    /**
     * 初始化音頻上下文
     */
    async initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('音頻引擎初始化成功');
        } catch (error) {
            console.error('音頻引擎初始化失敗:', error);
        }
    }
    
    /**
     * 開始播放聲音
     * @param {number} x - HSV 方框中的 X 座標 (0-1)
     * @param {number} y - HSV 方框中的 Y 座標 (0-1)
     */
    startSound(x, y) {
        if (!this.audioContext || this.isPlaying) return;
        
        // 計算音高 (基於 X 座標，對應大調音階中的音符)
        this.currentNote = Math.floor(x * 7); // 0-6 對應音階中的 7 個音符
        this.currentNote = Math.max(0, Math.min(6, this.currentNote));
        
        // 計算音量 (基於 Y 座標，Y=0 為最大音量)
        this.currentVolume = 1 - y;
        this.currentVolume = Math.max(0.1, Math.min(1, this.currentVolume));
        
        // 計算音色 (基於飽和度和明度的組合)
        // 使用更平滑的音色計算
        this.currentTimbre = x; // 主要基於水平位置（飽和度）
        
        this.playTone();
        this.isPlaying = true;
    }
    
    /**
     * 更新聲音參數 (在拖曳過程中)
     * @param {number} x - HSV 方框中的 X 座標 (0-1)
     * @param {number} y - HSV 方框中的 Y 座標 (0-1)
     */
    updateSound(x, y) {
        if (!this.isPlaying) return;
        
        // 更新音符
        const newNote = Math.floor(x * 7);
        const clampedNote = Math.max(0, Math.min(6, newNote));
        
        // 更新音量
        const newVolume = 1 - y;
        const clampedVolume = Math.max(0.1, Math.min(1, newVolume));
        
        // 更新音色
        const newTimbre = x; // 主要基於水平位置（飽和度）
        
        // 更新當前參數
        this.currentNote = clampedNote;
        this.currentVolume = clampedVolume;
        this.currentTimbre = newTimbre;
        
        // 獲取新的頻率
        const frequencies = this.majorScaleFrequencies[this.currentKey];
        const newFrequency = frequencies[clampedNote];
        
        // 更新所有振盪器的頻率
        if (this.oscillators) {
            this.oscillators.forEach(oscillator => {
                oscillator.frequency.setValueAtTime(newFrequency, this.audioContext.currentTime);
            });
        }
        
        // 更新音色和音量參數
        this.updateToneParameters();
    }
    
    /**
     * 停止播放聲音
     */
    stopSound() {
        // 停止所有振盪器
        if (this.oscillators) {
            this.oscillators.forEach(oscillator => {
                try {
                    oscillator.stop();
                } catch (error) {
                    // 忽略已經停止的振盪器錯誤
                }
            });
            this.oscillators = [];
        }
        
        // 斷開所有增益節點
        if (this.gainNodes) {
            this.gainNodes.forEach(gainNode => {
                gainNode.disconnect();
            });
            this.gainNodes = [];
        }
        
        // 斷開主增益節點
        if (this.masterGainNode) {
            this.masterGainNode.disconnect();
            this.masterGainNode = null;
        }
        
        this.isPlaying = false;
    }
    
    /**
     * 播放音調
     */
    playTone() {
        if (!this.audioContext) return;
        
        // 獲取當前調性的頻率
        const frequencies = this.majorScaleFrequencies[this.currentKey];
        const frequency = frequencies[this.currentNote];
        
        // 創建主增益節點
        this.masterGainNode = this.audioContext.createGain();
        this.masterGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        this.masterGainNode.gain.linearRampToValueAtTime(this.currentVolume * 0.3, this.audioContext.currentTime + 0.1);
        
        // 創建多個振盪器來實現連續音色變化
        this.oscillators = [];
        this.gainNodes = [];
        
        // 創建4個不同波形的振盪器
        const waveforms = ['sine', 'triangle', 'sawtooth', 'square'];
        
        for (let i = 0; i < waveforms.length; i++) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = waveforms[i];
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            // 根據音色值計算每個振盪器的音量
            const timbreWeight = this.calculateTimbreWeight(i, this.currentTimbre);
            gainNode.gain.setValueAtTime(timbreWeight, this.audioContext.currentTime);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGainNode);
            
            oscillator.start();
            
            this.oscillators.push(oscillator);
            this.gainNodes.push(gainNode);
        }
        
        // 連接到音頻輸出
        this.masterGainNode.connect(this.audioContext.destination);
        
        // 如果有錄音目標，也連接到錄音目標
        if (this.recordingDestination) {
            this.masterGainNode.connect(this.recordingDestination);
        }
    }
    
    /**
     * 計算音色權重
     * @param {number} oscillatorIndex - 振盪器索引 (0-3)
     * @param {number} timbre - 音色值 (0-1)
     */
    calculateTimbreWeight(oscillatorIndex, timbre) {
        // 將音色值 (0-1) 映射到4個振盪器的權重
        const targetPos = timbre * 3; // 將 0-1 映射到 0-3
        
        // 計算與目標位置的距離
        const distance = Math.abs(targetPos - oscillatorIndex);
        
        // 使用更平滑的權重函數
        if (distance <= 2) {
            // 使用平滑的權重衰減，確保連續性
            const weight = Math.max(0, 1 - (distance / 2));
            return weight * weight; // 平方以獲得更平滑的過渡
        } else {
            return 0;
        }
    }
    
    /**
     * 更新音調參數
     */
    updateToneParameters() {
        if (!this.oscillators || !this.gainNodes || !this.masterGainNode) return;
        
        // 更新主音量
        this.masterGainNode.gain.setValueAtTime(this.currentVolume * 0.3, this.audioContext.currentTime);
        
        // 更新每個振盪器的音色權重
        for (let i = 0; i < this.oscillators.length; i++) {
            const timbreWeight = this.calculateTimbreWeight(i, this.currentTimbre);
            this.gainNodes[i].gain.setValueAtTime(timbreWeight, this.audioContext.currentTime);
        }
    }
    
    /**
     * 設定調性
     * @param {string} key - 調性名稱 (C, G, D, A, E, B, F#, C#, F, Bb, Eb, Ab)
     */
    setKey(key) {
        if (this.majorScaleFrequencies[key]) {
            this.currentKey = key;
            console.log(`音頻引擎調性切換至: ${key}`);
            
            // 如果正在播放，重新播放以應用新的調性
            if (this.isPlaying) {
                // 停止當前聲音
                this.stopSound();
                // 重新播放以應用新的調性
                setTimeout(() => {
                    this.playTone();
                    this.isPlaying = true;
                }, 50); // 短暫延遲確保停止完成
            }
        }
    }
    
    // 音頻狀態更新功能已移除
    
    /**
     * 設置錄音目標
     * @param {MediaStreamAudioDestinationNode} destination - 錄音目標節點
     */
    setRecordingDestination(destination) {
        this.recordingDestination = destination;
        
        // 如果正在播放，重新連接到錄音目標
        if (this.isPlaying && this.masterGainNode && destination) {
            this.masterGainNode.connect(destination);
        }
    }
    
    /**
     * 清除錄音目標
     */
    clearRecordingDestination() {
        if (this.recordingDestination && this.masterGainNode) {
            this.masterGainNode.disconnect(this.recordingDestination);
        }
        this.recordingDestination = null;
    }
    
    /**
     * 獲取當前音頻參數
     */
    getCurrentAudioParams() {
        return {
            key: this.currentKey,
            note: this.currentNote,
            volume: this.currentVolume,
            timbre: this.currentTimbre,
            isPlaying: this.isPlaying
        };
    }
}

export default AudioEngine;
