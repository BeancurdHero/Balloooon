// 音频管理模块
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.bgmElement = null;
        this.bgmPlaying = false;
        this.initialized = false;
    }

    // 初始化音频上下文（需要用户交互后调用）
    init() {
        if (this.initialized) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            // 解锁 AudioContext
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.initialized = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    // 生成气球破裂音效
    createPopSound() {
        if (!this.audioContext) return;

        const ctx = this.audioContext;
        const now = ctx.currentTime;

        // 创建噪声缓冲
        const bufferSize = ctx.sampleRate * 0.1;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        // 滤波器
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.1);

        // 增益（提高音量）
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.1);
    }

    // 播放背景音乐（使用 mp3 文件）
    playBGM() {
        if (this.bgmPlaying) return;

        this.bgmPlaying = true;

        try {
            this.bgmElement = new Audio('sounds/bgm.mp3');
            this.bgmElement.loop = true;
            this.bgmElement.volume = 0.5;

            // 确保音频可以播放
            const playPromise = this.bgmElement.play();

            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    console.log('BGM autoplay blocked, will retry on user interaction');
                    this.bgmPlaying = false;
                });
            }
        } catch (e) {
            console.log('Failed to play BGM:', e);
            this.bgmPlaying = false;
        }
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmElement) {
            this.bgmElement.pause();
            this.bgmElement.currentTime = 0;
            this.bgmElement = null;
        }
    }

    // 播放爆炸音效
    playExplosionSound() {
        if (!this.audioContext) return;

        const ctx = this.audioContext;
        const now = ctx.currentTime;

        // 爆炸噪声
        const bufferSize = ctx.sampleRate * 0.3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.3);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start(now);
        noise.stop(now + 0.3);
    }

    // 播放游戏结束音效
    playGameOverSound() {
        if (!this.audioContext) return;

        const ctx = this.audioContext;
        const now = ctx.currentTime;

        // 下降音阶
        const notes = [523.25, 392.00, 329.63, 261.63];
        let time = now;

        notes.forEach(freq => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time);

            gain.gain.setValueAtTime(0.1, time);
            gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(time);
            osc.stop(time + 0.3);

            time += 0.2;
        });
    }
}

// 全局音频管理器实例
const audioManager = new AudioManager();
