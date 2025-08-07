document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const stepValue = document.getElementById('step-value');
    const bpmValue = document.getElementById('bpm-value');
    const decreaseBtn = document.querySelector('.decrease');
    const increaseBtn = document.querySelector('.increase');
    const presetBtns = document.querySelectorAll('.preset-btn');
    const metronomeBtn = document.getElementById('metronome-btn');
    const metronomeCircle = document.querySelector('.metronome-circle');
    const playBtn = document.getElementById('play-btn');
    const metronomeStatus = document.querySelector('.metronome-status');
    const soundBtns = document.querySelectorAll('.sound-btn');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.querySelector('.volume-value');
    const infoBtn = document.querySelector('.info-btn');
    const infoPopup = document.querySelector('.info-popup');
    const timerOptions = document.querySelectorAll('.timer-option');
    const customTimeInput = document.getElementById('custom-time');
    const startRunBtn = document.getElementById('start-run-btn');
    
    // 初始化变量
    let currentStepValue = 180;
    let metronomeActive = false;
    let metronomeInterval = null;
    let audioContext = null;
    let currentSoundType = 'beep';
    let currentVolume = 0.6;
    let selectedTime = 15;
    let runningTimer = null;
    let runStartTime = null;
    
    // 更新步频显示
    function updateStepValue(value) {
        currentStepValue = value;
        stepValue.textContent = value;
        bpmValue.textContent = value;
        
        // 如果节拍器正在运行，更新节拍器速度
        if (metronomeActive) {
            startMetronome();
        }
        
        // 更新预设按钮的激活状态
        presetBtns.forEach(btn => {
            if (parseInt(btn.dataset.value) === currentStepValue) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    // 增加步频
    increaseBtn.addEventListener('click', function() {
        if (currentStepValue < 300) {
            updateStepValue(currentStepValue + 5);
        }
    });
    
    // 减少步频
    decreaseBtn.addEventListener('click', function() {
        if (currentStepValue > 100) {
            updateStepValue(currentStepValue - 5);
        }
    });
    
    // 预设按钮点击事件
    presetBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            updateStepValue(parseInt(this.dataset.value));
        });
    });
    
    // 创建音频上下文
    function createAudioContext() {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // 播放不同类型的节拍声音
    function playSound(type = currentSoundType) {
        if (!audioContext) {
            createAudioContext();
        }
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        const now = audioContext.currentTime;
        
        switch(type) {
            case 'beep':
                oscillator.type = 'sine';
                oscillator.frequency.value = 800;
                gainNode.gain.setValueAtTime(currentVolume, now);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                oscillator.start(now);
                oscillator.stop(now + 0.1);
                break;
                
            case 'click':
                oscillator.type = 'square';
                oscillator.frequency.value = 1000;
                gainNode.gain.setValueAtTime(currentVolume * 0.8, now);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                oscillator.start(now);
                oscillator.stop(now + 0.05);
                break;
                
            case 'wood':
                oscillator.type = 'triangle';
                oscillator.frequency.value = 400;
                gainNode.gain.setValueAtTime(currentVolume * 0.9, now);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                oscillator.start(now);
                oscillator.stop(now + 0.15);
                break;
                
            case 'clap':
                // 模拟拍手声 - 使用白噪声
                const bufferSize = audioContext.sampleRate * 0.1;
                const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
                const output = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    output[i] = (Math.random() * 2 - 1) * 0.3;
                }
                const whiteNoise = audioContext.createBufferSource();
                whiteNoise.buffer = buffer;
                whiteNoise.connect(gainNode);
                gainNode.gain.setValueAtTime(currentVolume * 0.7, now);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                whiteNoise.start(now);
                whiteNoise.stop(now + 0.1);
                return;
                
            case 'tick':
                oscillator.type = 'sawtooth';
                oscillator.frequency.value = 1200;
                gainNode.gain.setValueAtTime(currentVolume * 0.6, now);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
                oscillator.start(now);
                oscillator.stop(now + 0.03);
                break;
        }
    }
    
    // 启动节拍器
    function startMetronome() {
        if (metronomeInterval) {
            clearInterval(metronomeInterval);
        }
        
        const interval = 60000 / currentStepValue;
        
        metronomeInterval = setInterval(() => {
            playSound();
            
            // 添加视觉反馈
            metronomeCircle.classList.add('active');
            setTimeout(() => {
                metronomeCircle.classList.remove('active');
            }, 100);
        }, interval);
    }
    
    // 停止节拍器
    function stopMetronome() {
        if (metronomeInterval) {
            clearInterval(metronomeInterval);
            metronomeInterval = null;
        }
    }
    
    // 节拍器按钮点击事件
    if (metronomeBtn) {
        metronomeBtn.addEventListener('click', function() {
            toggleMetronome();
        });
    }
    
    // 播放按钮点击事件
    playBtn.addEventListener('click', function() {
        toggleMetronome();
    });
    
    // 切换节拍器状态
    function toggleMetronome() {
        metronomeActive = !metronomeActive;
        
        if (metronomeActive) {
            startMetronome();
            metronomeStatus.textContent = '正在播放';
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            playBtn.classList.add('playing');
        } else {
            stopMetronome();
            metronomeStatus.textContent = '已停止';
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            playBtn.classList.remove('playing');
        }
    }
    
    // 声音类型选择
    soundBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            soundBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentSoundType = this.dataset.sound;
        });
    });
    
    // 音量控制
    volumeSlider.addEventListener('input', function() {
        currentVolume = this.value / 100;
        volumeValue.textContent = this.value + '%';
    });
    
    // 信息按钮点击事件
    infoBtn.addEventListener('click', function() {
        infoPopup.classList.toggle('show');
    });
    
    // 点击弹窗外部关闭弹窗
    infoPopup.addEventListener('click', function(e) {
        if (e.target === infoPopup) {
            infoPopup.classList.remove('show');
        }
    });
    
    // 计时器选项
    timerOptions.forEach(btn => {
        btn.addEventListener('click', function() {
            timerOptions.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedTime = parseInt(this.dataset.time);
            customTimeInput.value = selectedTime;
        });
    });
    
    // 自定义时间输入
    customTimeInput.addEventListener('input', function() {
        selectedTime = parseInt(this.value) || 15;
        timerOptions.forEach(b => b.classList.remove('active'));
    });
    
    // 开始跑步按钮
    startRunBtn.addEventListener('click', function() {
        if (runningTimer) {
            // 停止跑步
            clearInterval(runningTimer);
            runningTimer = null;
            this.innerHTML = '<i class="fas fa-running"></i><span>开始跑步</span>';
            this.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';
            
            // 停止节拍器
            if (metronomeActive) {
                toggleMetronome();
            }
            
            // 保存跑步记录
            saveRunRecord();
        } else {
            // 开始跑步
            runStartTime = new Date();
            this.innerHTML = '<i class="fas fa-stop"></i><span>停止跑步</span>';
            this.style.background = 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)';
            
            // 启动节拍器
            if (!metronomeActive) {
                toggleMetronome();
            }
            
            // 启动计时器
            let remainingTime = selectedTime * 60; // 转换为秒
            runningTimer = setInterval(() => {
                remainingTime--;
                const minutes = Math.floor(remainingTime / 60);
                const seconds = remainingTime % 60;
                this.innerHTML = `<i class="fas fa-stop"></i><span>${minutes}:${seconds.toString().padStart(2, '0')}</span>`;
                
                if (remainingTime <= 0) {
                    // 时间到，自动停止
                    this.click();
                    alert('跑步时间到！恭喜完成今天的超慢跑训练！');
                }
            }, 1000);
        }
    });
    
    // 保存跑步记录
    function saveRunRecord() {
        if (!runStartTime) return;
        
        const endTime = new Date();
        const duration = Math.floor((endTime - runStartTime) / 1000 / 60); // 分钟
        const distance = Math.round(duration * 0.1 * 10) / 10; // 假设每分钟跑100米
        const pace = Math.floor(10 / (distance / duration)); // 配速
        
        const record = {
            date: endTime,
            duration: duration,
            distance: distance,
            pace: pace,
            spm: currentStepValue
        };
        
        // 保存到本地存储
        let records = JSON.parse(localStorage.getItem('runRecords') || '[]');
        records.unshift(record);
        records = records.slice(0, 10); // 只保留最近10条记录
        localStorage.setItem('runRecords', JSON.stringify(records));
        
        // 更新显示
        updateStatsDisplay();
        updateHistoryDisplay();
    }
    
    // 更新统计显示
    function updateStatsDisplay() {
        const records = JSON.parse(localStorage.getItem('runRecords') || '[]');
        
        if (records.length > 0) {
            const totalDistance = records.reduce((sum, record) => sum + record.distance, 0);
            const totalDuration = records.reduce((sum, record) => sum + record.duration, 0);
            const totalSteps = records.reduce((sum, record) => sum + (record.duration * record.spm), 0);
            const avgSpm = Math.round(records.reduce((sum, record) => sum + record.spm, 0) / records.length);
            
            document.querySelector('.stats-grid .stat-card:nth-child(1) .stat-value').textContent = totalDistance.toFixed(1);
            document.querySelector('.stats-grid .stat-card:nth-child(2) .stat-value').textContent = 
                Math.floor(totalDuration / 60) + ':' + (totalDuration % 60).toString().padStart(2, '0');
            document.querySelector('.stats-grid .stat-card:nth-child(3) .stat-value').textContent = totalSteps;
            document.querySelector('.stats-grid .stat-card:nth-child(4) .stat-value').textContent = avgSpm;
        }
    }
    
    // 更新历史记录显示
    function updateHistoryDisplay() {
        const records = JSON.parse(localStorage.getItem('runRecords') || '[]');
        const historyList = document.querySelector('.history-list');
        
        historyList.innerHTML = '';
        
        if (records.length === 0) {
            historyList.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">暂无跑步记录</div>';
            return;
        }
        
        records.forEach(record => {
            const date = new Date(record.date);
            const dateStr = `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
            const paceMin = Math.floor(record.pace);
            const paceSec = Math.round((record.pace - paceMin) * 60);
            
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div class="history-info">
                    <div class="history-date">${dateStr}</div>
                    <div class="history-details">${record.distance}km 跑步 · ${paceMin}'${paceSec.toString().padStart(2, '0')}"</div>
                </div>
                <div class="history-duration">${Math.floor(record.duration / 60)}:${(record.duration % 60).toString().padStart(2, '0')}</div>
            `;
            historyList.appendChild(historyItem);
        });
    }
    
    // 初始化
    updateStepValue(currentStepValue);
    updateStatsDisplay();
    updateHistoryDisplay();
    
    // 设置默认选中的计时器选项
    document.querySelector('.timer-option[data-time="15"]').classList.add('active');
});