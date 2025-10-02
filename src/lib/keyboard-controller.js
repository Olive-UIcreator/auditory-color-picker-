/**
 * 鍵盤控制引擎 - 負責鍵盤音符彈奏功能
 * 參考 Ableton Learning Synths 的鍵盤控制設計
 */

class KeyboardController {
    constructor(audioEngine) {
        this.audioEngine = audioEngine;
        this.activeNotes = new Map(); // 追蹤當前按下的音符
        this.keyMapping = this.createKeyMapping();
        this.isEnabled = true;
        this.recordingEngine = null; // 錄音引擎引用
        
        this.initKeyboardController();
    }
    
    /**
     * 創建鍵盤映射
     * 使用電腦鍵盤的字母和數字鍵來對應音符
     */
    createKeyMapping() {
        return {
            // 第一行：數字鍵 1-7 對應音階
            '1': { note: 0, octave: 0 }, // C
            '2': { note: 1, octave: 0 }, // D
            '3': { note: 2, octave: 0 }, // E
            '4': { note: 3, octave: 0 }, // F
            '5': { note: 4, octave: 0 }, // G
            '6': { note: 5, octave: 0 }, // A
            '7': { note: 6, octave: 0 }, // B
            
            // 第二行：字母鍵 Q-P 對應高八度音階
            'q': { note: 0, octave: 1 }, // C
            'w': { note: 1, octave: 1 }, // D
            'e': { note: 2, octave: 1 }, // E
            'r': { note: 3, octave: 1 }, // F
            't': { note: 4, octave: 1 }, // G
            'y': { note: 5, octave: 1 }, // A
            'u': { note: 6, octave: 1 }, // B
            
            // 第三行：字母鍵 A-L 對應低八度音階
            'a': { note: 0, octave: -1 }, // C
            's': { note: 1, octave: -1 }, // D
            'd': { note: 2, octave: -1 }, // E
            'f': { note: 3, octave: -1 }, // F
            'g': { note: 4, octave: -1 }, // G
            'h': { note: 5, octave: -1 }, // A
            'j': { note: 6, octave: -1 }, // B
            
            // 移除特殊鍵，只保留音符按鍵
        };
    }
    
    /**
     * 初始化鍵盤控制器
     */
    initKeyboardController() {
        // 綁定鍵盤事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        
        // 防止頁面滾動
        document.addEventListener('keydown', (e) => {
            if (this.keyMapping[e.key.toLowerCase()] && this.isEnabled) {
                e.preventDefault();
            }
        });
        
        console.log('鍵盤控制器初始化完成');
    }
    
    /**
     * 處理按鍵按下
     */
    handleKeyDown(event) {
        if (!this.isEnabled) return;
        
        const key = event.key.toLowerCase();
        const mapping = this.keyMapping[key];
        
        if (!mapping) return;
        
        // 防止重複觸發
        if (event.repeat) return;
        
        if (mapping.note !== undefined) {
            // 音符按鍵
            this.playNote(mapping.note, mapping.octave);
        } else if (mapping.action) {
            // 特殊功能鍵
            this.handleSpecialKey(mapping.action, event);
        }
    }
    
    /**
     * 處理按鍵釋放
     */
    handleKeyUp(event) {
        if (!this.isEnabled) return;
        
        const key = event.key.toLowerCase();
        const mapping = this.keyMapping[key];
        
        if (!mapping) return;
        
        if (mapping.note !== undefined) {
            // 音符按鍵釋放
            this.stopNote(mapping.note, mapping.octave);
        }
    }
    
    /**
     * 播放音符
     */
    playNote(note, octave) {
        const noteKey = `${note}-${octave}`;
        
        // 如果音符已經在播放，不重複播放
        if (this.activeNotes.has(noteKey)) return;
        
        // 計算實際頻率
        const frequency = this.calculateFrequency(note, octave);
        
        // 創建振盪器
        const oscillator = this.audioEngine.audioContext.createOscillator();
        const gainNode = this.audioEngine.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, this.audioEngine.audioContext.currentTime);
        
        // 設定音量
        gainNode.gain.setValueAtTime(0, this.audioEngine.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioEngine.audioContext.currentTime + 0.1);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioEngine.audioContext.destination);
        
        // 如果正在錄音，連接到錄音引擎
        if (this.recordingEngine && this.recordingEngine.isRecording) {
            this.recordingEngine.connectAudioNode(gainNode);
        }
        
        oscillator.start();
        
        // 儲存振盪器資訊
        this.activeNotes.set(noteKey, {
            oscillator: oscillator,
            gainNode: gainNode,
            note: note,
            octave: octave,
            frequency: frequency
        });
        
        // 更新UI顯示
        this.updateKeyboardDisplay(note, octave, true);
        
        console.log(`播放音符: ${this.getNoteName(note)} (八度 ${octave})`);
    }
    
    /**
     * 停止音符
     */
    stopNote(note, octave) {
        const noteKey = `${note}-${octave}`;
        const noteInfo = this.activeNotes.get(noteKey);
        
        if (!noteInfo) return;
        
        // 漸弱停止
        noteInfo.gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioEngine.audioContext.currentTime + 0.1);
        
        setTimeout(() => {
            try {
                noteInfo.oscillator.stop();
                noteInfo.oscillator.disconnect();
                noteInfo.gainNode.disconnect();
            } catch (error) {
                // 忽略已經停止的振盪器錯誤
            }
        }, 100);
        
        this.activeNotes.delete(noteKey);
        
        // 更新UI顯示
        this.updateKeyboardDisplay(note, octave, false);
        
        console.log(`停止音符: ${this.getNoteName(note)} (八度 ${octave})`);
    }
    
    /**
     * 計算頻率
     */
    calculateFrequency(note, octave) {
        const frequencies = this.audioEngine.majorScaleFrequencies[this.audioEngine.currentKey];
        const baseFrequency = frequencies[note];
        
        // 根據八度調整頻率
        return baseFrequency * Math.pow(2, octave);
    }
    
    /**
     * 獲取音符名稱
     */
    getNoteName(note) {
        const noteNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        return noteNames[note];
    }
    
    /**
     * 處理特殊功能鍵
     */
    handleSpecialKey(action, event) {
        switch (action) {
            case 'toggle_sustain':
                this.toggleSustain();
                break;
            case 'octave_up':
                this.shiftOctave(1);
                break;
            case 'octave_down':
                this.shiftOctave(-1);
                break;
        }
    }
    
    /**
     * 切換延音模式
     */
    toggleSustain() {
        // 這裡可以實現延音踏板功能
        console.log('延音踏板切換');
    }
    
    /**
     * 移調功能
     */
    shiftOctave(direction) {
        // 停止所有當前音符
        this.stopAllNotes();
        
        // 這裡可以實現移調功能
        console.log(`移調: ${direction > 0 ? '升' : '降'}八度`);
    }
    
    /**
     * 停止所有音符
     */
    stopAllNotes() {
        this.activeNotes.forEach((noteInfo, noteKey) => {
            this.stopNote(noteInfo.note, noteInfo.octave);
        });
    }
    
    /**
     * 更新鍵盤顯示
     */
    updateKeyboardDisplay(note, octave, isPressed) {
        const noteName = this.getNoteName(note);
        const keyElement = document.querySelector(`[data-note="${noteName}"][data-octave="${octave}"]`);
        
        if (keyElement) {
            if (isPressed) {
                keyElement.classList.add('pressed');
            } else {
                keyElement.classList.remove('pressed');
            }
        }
        
        // 更新當前播放的音符顯示
        this.updateActiveNotesDisplay();
    }
    
    /**
     * 更新當前播放音符顯示
     */
    updateActiveNotesDisplay() {
        const activeNotesDisplay = document.getElementById('activeNotes');
        if (!activeNotesDisplay) return;
        
        const activeNotes = Array.from(this.activeNotes.values()).map(noteInfo => {
            return `${this.getNoteName(noteInfo.note)}${noteInfo.octave >= 0 ? '+' : ''}${noteInfo.octave}`;
        });
        
        activeNotesDisplay.textContent = activeNotes.length > 0 ? 
            `正在播放: ${activeNotes.join(', ')}` : 
            '按鍵盤上的字母和數字鍵來彈奏';
    }
    
    /**
     * 啟用/停用鍵盤控制
     */
    setEnabled(enabled) {
        this.isEnabled = enabled;
        
        if (!enabled) {
            this.stopAllNotes();
        }
        
        console.log(`鍵盤控制${enabled ? '已啟用' : '已停用'}`);
    }
    
    /**
     * 設定錄音引擎
     * @param {RecordingEngine} recordingEngine - 錄音引擎實例
     */
    setRecordingEngine(recordingEngine) {
        this.recordingEngine = recordingEngine;
    }
    
    /**
     * 獲取鍵盤狀態
     */
    getKeyboardState() {
        return {
            isEnabled: this.isEnabled,
            activeNotes: this.activeNotes.size,
            keyMapping: Object.keys(this.keyMapping).length
        };
    }
}

export default KeyboardController;
