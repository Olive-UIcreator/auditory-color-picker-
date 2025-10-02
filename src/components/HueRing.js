/**
 * 色相環元件
 * 負責12個調性區塊的生成和互動邏輯
 */

class HueRing {
    constructor(audioEngine, colorPicker) {
        this.audioEngine = audioEngine;
        this.colorPicker = colorPicker;
        this.hueRing = document.getElementById('hueRing');
        
        // 12個大調的色相角度 - 根據正確的五度圈設計
        // 五度圈順序：C → G → D → A → E → B → F# → C# → G# → D# → A# → F → C
        this.keyHues = {
            'C': 0,      // 紅色 (頂部)
            'G': 30,     // 橘色
            'D': 60,     // 黃色
            'A': 90,     // 黃綠色
            'E': 120,    // 綠色
            'B': 150,    // 青綠色
            'F#': 180,   // 青色
            'C#': 210,   // 青藍色
            'G#': 240,   // 藍色
            'D#': 270,   // 藍紫色
            'A#': 300,   // 紫色
            'F': 330     // 紫紅色
        };
        
        this.keys = Object.keys(this.keyHues);
        this.currentKey = 'C';
        
        this.initHueRing();
        this.initEventListeners();
    }
    
    /**
     * 初始化色相環
     */
    initHueRing() {
        // 清除現有內容
        this.hueRing.innerHTML = '';
        
        // 創建 SVG 容器
        this.createSVGRing();
        
        // 延遲設定當前調性，確保DOM元素完全創建
        setTimeout(() => {
            this.setCurrentKey('C');
            // 強制更新外觀，確保C標籤顯示黃色高亮
            this.updateHueRingAppearance();
            console.log('初始化完成，C調性已設為選定狀態');
        }, 10);
    }
    
    /**
     * 創建 SVG 圓形環狀結構
     */
    createSVGRing() {
        // 創建 SVG 元素
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.setAttribute('viewBox', '0 0 500 500'); // 進一步增加 viewBox 避免遮擋
        svg.style.position = 'absolute';
        svg.style.top = '0';
        svg.style.left = '0';
        svg.style.cursor = 'pointer';
        
        // SVG 設定
        const centerX = 250; // 調整中心點配合更大的viewBox
        const centerY = 250;
        const innerRadius = 160; // 內半徑
        const outerRadius = 200; // 外半徑
        
        // 為每個調性創建圓弧形區塊
        this.keys.forEach((key, index) => {
            const path = this.createArcPath(key, index, centerX, centerY, innerRadius, outerRadius);
            svg.appendChild(path);
            
            // 創建標籤
            const label = this.createSVGLabel(key, index, centerX, centerY, innerRadius, outerRadius);
            svg.appendChild(label);
        });
        
        this.hueRing.appendChild(svg);
    }
    
    /**
     * 創建圓弧形路徑
     * @param {string} key - 調性名稱
     * @param {number} index - 索引
     * @param {number} centerX - 中心 X
     * @param {number} centerY - 中心 Y
     * @param {number} innerRadius - 內半徑
     * @param {number} outerRadius - 外半徑
     */
    createArcPath(key, index, centerX, centerY, innerRadius, outerRadius) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        // 計算角度
        const anglePerBlock = 360 / 12;
        const startAngle = (index * anglePerBlock - 90) * Math.PI / 180; // -90度讓C在頂部
        const endAngle = ((index + 1) * anglePerBlock - 90) * Math.PI / 180;
        
        // 計算圓弧路徑
        const largeArcFlag = anglePerBlock > 180 ? 1 : 0;
        
        const x1 = centerX + outerRadius * Math.cos(startAngle);
        const y1 = centerY + outerRadius * Math.sin(startAngle);
        const x2 = centerX + outerRadius * Math.cos(endAngle);
        const y2 = centerY + outerRadius * Math.sin(endAngle);
        
        const x3 = centerX + innerRadius * Math.cos(endAngle);
        const y3 = centerY + innerRadius * Math.sin(endAngle);
        const x4 = centerX + innerRadius * Math.cos(startAngle);
        const y4 = centerY + innerRadius * Math.sin(startAngle);
        
        const pathData = `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;
        
        path.setAttribute('d', pathData);
        path.setAttribute('fill', `hsl(${this.keyHues[key]}, 80%, 60%)`);
        path.setAttribute('stroke', 'none');
        path.setAttribute('class', 'key-arc');
        path.setAttribute('data-key', key);
        path.style.cursor = 'pointer';
        path.style.transition = 'all 0.3s ease';
        
        // 添加懸停效果 - 簡潔的亮度變化
        path.addEventListener('mouseenter', () => {
            path.style.filter = 'brightness(1.15)';
        });
        
        path.addEventListener('mouseleave', () => {
            if (path.getAttribute('data-key') !== this.currentKey) {
                path.style.filter = 'brightness(1)';
            }
        });
        
        return path;
    }
    
    /**
     * 創建 SVG 標籤 - 位於色相環外側
     * @param {string} key - 調性名稱
     * @param {number} index - 索引
     * @param {number} centerX - 中心 X
     * @param {number} centerY - 中心 Y
     * @param {number} innerRadius - 內半徑
     * @param {number} outerRadius - 外半徑
     */
    createSVGLabel(key, index, centerX, centerY, innerRadius, outerRadius) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        
        // 計算標籤位置 - 移到外側
        const anglePerBlock = 360 / 12;
        const labelAngle = (index * anglePerBlock + anglePerBlock / 2 - 90) * Math.PI / 180;
        const labelRadius = outerRadius + 30; // 比外半徑多30px，放在外側
        
        const labelX = centerX + labelRadius * Math.cos(labelAngle);
        const labelY = centerY + labelRadius * Math.sin(labelAngle);
        
        text.setAttribute('x', labelX);
        text.setAttribute('y', labelY);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('class', 'key-label');
        text.setAttribute('data-key', key);
        text.textContent = key;
        text.style.fontSize = '12px'; // 縮小9pt (從18px縮小到12px)
        text.style.fontWeight = 'bold';
        text.style.fill = '#ffffff';
        text.style.fontFamily = 'Arial, sans-serif';
        text.style.pointerEvents = 'none';
        text.style.transition = 'all 0.3s ease';
        
        // 簡化標籤樣式，不使用複雜的陰影效果
        
        return text;
    }

    /**
     * 創建調性區塊 (舊方法，已棄用)
     * @param {string} key - 調性名稱
     * @param {number} index - 索引
     */
    createKeyBlock(key, index) {
        const block = document.createElement('div');
        block.className = 'key-block';
        block.dataset.key = key;
        
        // 計算區塊的角度範圍 (每個區塊30度)
        const anglePerBlock = 360 / 12;
        const startAngle = index * anglePerBlock;
        const endAngle = (index + 1) * anglePerBlock;
        
        // 設定區塊樣式 - 圓形外觀
        block.style.position = 'absolute';
        block.style.width = '100%';
        block.style.height = '100%';
        block.style.borderRadius = '50%';
        block.style.cursor = 'pointer';
        block.style.transition = 'all 0.3s ease';
        block.style.overflow = 'hidden'; // 確保內容不會超出圓形邊界
        
        // 使用 clip-path 創建扇形區塊，調整內外半徑以適應圓形
        const centerX = 50;
        const centerY = 50;
        const innerRadius = 40; // 內半徑百分比 - 增加內徑讓標籤有更多空間
        const outerRadius = 50; // 外半徑百分比
        
        const startPoint = this.getPointOnCircle(centerX, centerY, outerRadius, startAngle);
        const endPoint = this.getPointOnCircle(centerX, centerY, outerRadius, endAngle);
        const innerStartPoint = this.getPointOnCircle(centerX, centerY, innerRadius, startAngle);
        const innerEndPoint = this.getPointOnCircle(centerX, centerY, innerRadius, endAngle);
        
        block.style.clipPath = `polygon(${centerX}% ${centerY}%, ${startPoint}, ${endPoint}, ${innerEndPoint}, ${innerStartPoint})`;
        
        // 設定區塊顏色
        const hue = this.keyHues[key];
        block.style.backgroundColor = `hsl(${hue}, 80%, 60%)`;
        
        // 添加調性標籤
        const label = document.createElement('div');
        label.className = 'key-label';
        label.textContent = key;
        label.style.position = 'absolute';
        label.style.fontSize = '16px';
        label.style.fontWeight = 'bold';
        label.style.color = '#ffffff';
        label.style.textShadow = '2px 2px 4px rgba(0, 0, 0, 0.8)';
        label.style.pointerEvents = 'none';
        label.style.zIndex = '5';
        label.style.transform = 'translate(-50%, -50%)';
        
        // 計算標籤位置 - 調整到更內側避免被裁切
        const labelAngle = startAngle + anglePerBlock / 2;
        const labelRadius = 45; // 標籤位置 - 調整到更內側
        const labelX = centerX + labelRadius * Math.cos((labelAngle * Math.PI) / 180);
        const labelY = centerY + labelRadius * Math.sin((labelAngle * Math.PI) / 180);
        
        label.style.left = `${labelX}%`;
        label.style.top = `${labelY}%`;
        
        block.appendChild(label);
        
        // 添加發光懸停效果
        block.addEventListener('mouseenter', () => {
            // 使用發光效果替代縮放
            const hue = this.keyHues[key];
            block.style.filter = 'brightness(1.2)';
            block.style.boxShadow = `0 0 30px hsl(${hue}, 80%, 60%), 0 0 60px rgba(255, 255, 255, 0.3)`;
        });
        
        block.addEventListener('mouseleave', () => {
            if (block.dataset.key !== this.currentKey) {
                block.style.filter = 'brightness(1)';
                block.style.boxShadow = 'none';
            }
        });
        
        this.hueRing.appendChild(block);
    }
    
    /**
     * 獲取圓周上的點座標
     * @param {number} centerX - 圓心 X
     * @param {number} centerY - 圓心 Y
     * @param {number} radius - 半徑
     * @param {number} angle - 角度
     */
    getPointOnCircle(centerX, centerY, radius, angle) {
        const radians = (angle * Math.PI) / 180;
        const x = centerX + radius * Math.cos(radians);
        const y = centerY + radius * Math.sin(radians);
        return `${x}% ${y}%`;
    }
    
    /**
     * 播放大三和弦聲音
     * @param {string} key - 調性名稱
     */
    playChordSound(key) {
        if (!this.audioEngine || !this.audioEngine.audioContext) return;
        
        // 獲取調性對應的頻率
        const frequencies = this.audioEngine.majorScaleFrequencies[key];
        if (!frequencies) return;
        
        // 大三和弦：根音、大三度、純五度
        const rootFreq = frequencies[0]; // 根音
        const thirdFreq = frequencies[2]; // 大三度
        const fifthFreq = frequencies[4]; // 純五度
        
        // 創建三個振盪器播放和弦
        const oscillators = [];
        const gainNodes = [];
        
        [rootFreq, thirdFreq, fifthFreq].forEach((frequency, index) => {
            const oscillator = this.audioEngine.audioContext.createOscillator();
            const gainNode = this.audioEngine.audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, this.audioEngine.audioContext.currentTime);
            
            // 設定音量包絡（快速淡入淡出）
            const volume = index === 0 ? 0.3 : 0.2; // 根音稍大
            gainNode.gain.setValueAtTime(0, this.audioEngine.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(volume, this.audioEngine.audioContext.currentTime + 0.05);
            gainNode.gain.linearRampToValueAtTime(0, this.audioEngine.audioContext.currentTime + 0.8);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioEngine.audioContext.destination);
            
            oscillator.start();
            oscillator.stop(this.audioEngine.audioContext.currentTime + 0.8);
            
            oscillators.push(oscillator);
            gainNodes.push(gainNode);
        });
    }
    
    /**
     * 初始化事件監聽器
     */
    initEventListeners() {
        // 為每個調性區塊添加點擊事件
        this.hueRing.addEventListener('click', (event) => {
            const keyArc = event.target.closest('[data-key]');
            if (keyArc) {
                const key = keyArc.getAttribute('data-key');
                this.setCurrentKey(key);
                this.playChordSound(key);
            }
        });
        
        // 觸控事件支援
        this.hueRing.addEventListener('touchstart', (event) => {
            event.preventDefault();
            const keyArc = event.target.closest('[data-key]');
            if (keyArc) {
                const key = keyArc.getAttribute('data-key');
                this.setCurrentKey(key);
                this.playChordSound(key);
            }
        });
    }
    
    /**
     * 設定當前調性
     * @param {string} key - 調性名稱
     */
    setCurrentKey(key) {
        if (this.keyHues[key] === undefined) {
            console.log(`無效的調性: ${key}`);
            return;
        }
        
        // 更新當前調性
        this.currentKey = key;
        
        // 更新音頻引擎的調性
        this.audioEngine.setKey(key);
        
        // 更新色相環的整體外觀
        this.updateHueRingAppearance();
        
        // 更新色彩選擇器的色相
        const hue = this.keyHues[key];
        console.log(`設定調性 ${key}，色相值: ${hue}`);
        this.colorPicker.setHue(hue);
        
        // 重置HSV方框的選擇器位置到右上角（飽和度100%，明度100%）
        this.colorPicker.setSaturation(100);
        this.colorPicker.setValue(100);
        
        console.log(`調性切換至: ${key}, 色相: ${hue}°`);
    }
    
    /**
     * 更新色相環的整體外觀
     */
    updateHueRingAppearance() {
        // 更新所有調性圓弧的樣式
        const keyArcs = this.hueRing.querySelectorAll('.key-arc');
        const keyLabels = this.hueRing.querySelectorAll('.key-label');
        
        keyArcs.forEach(arc => {
            const key = arc.getAttribute('data-key');
            
            if (key === this.currentKey) {
                // 當前選定的調性 - 簡潔的亮度變化
                arc.style.filter = 'brightness(1.25)';
                arc.setAttribute('stroke', 'none');
                arc.setAttribute('stroke-width', '0');
            } else {
                // 其他調性 - 正常顯示
                arc.style.filter = 'brightness(1)';
                arc.setAttribute('stroke', 'none');
                arc.setAttribute('stroke-width', '0');
            }
        });
        
        keyLabels.forEach(label => {
            const key = label.getAttribute('data-key');
            
            if (key === this.currentKey) {
                // 高亮標籤 - 移除發光效果
                label.style.fontSize = '14px'; // 選定狀態稍微大一點
                label.style.fill = '#ffff00';
                label.style.filter = 'none';
                console.log(`標籤 ${key} 設為選定狀態 (黃色)`);
            } else {
                // 恢復標籤樣式
                label.style.fontSize = '12px'; // 正常狀態縮小9pt
                label.style.fill = '#ffffff';
                label.style.filter = 'none';
            }
        });
    }
    
    /**
     * 獲取當前調性
     */
    getCurrentKey() {
        return this.currentKey;
    }
    
    /**
     * 獲取調性對應的色相
     * @param {string} key - 調性名稱
     */
    getKeyHue(key) {
        return this.keyHues[key] || 0;
    }
    
    /**
     * 根據色相獲取對應的調性
     * @param {number} hue - 色相值
     */
    getKeyFromHue(hue) {
        // 找到最接近的調性
        let closestKey = 'C';
        let minDifference = 360;
        
        this.keys.forEach(key => {
            const keyHue = this.keyHues[key];
            let difference = Math.abs(hue - keyHue);
            
            // 處理色相環的循環特性
            if (difference > 180) {
                difference = 360 - difference;
            }
            
            // 特別處理C調性：如果色相接近0度或360度，優先選擇C調性
            if (key === 'C') {
                if (hue < 15 || hue > 345) {
                    difference = Math.min(hue, 360 - hue);
                }
            }
            
            if (difference < minDifference) {
                minDifference = difference;
                closestKey = key;
            }
        });
        
        return closestKey;
    }
}

export default HueRing;