// 气球消消乐游戏主逻辑

// 莫兰迪色系
const MORANDI_COLORS = [
    '#D4A5A5', // 灰粉
    '#9EB1CD', // 灰蓝
    '#A8C69F', // 灰绿
    '#E8D5B7', // 灰黄
    '#B8A9C9', // 灰紫
    '#E6C4A0', // 灰橙
    '#C4B7D6', // 薰衣草灰
];

// 游戏配置
const CONFIG = {
    GAME_DURATION: 30,      // 游戏时长（秒）
    SCORE_PER_BALLOON: 10,  // 每个普通气球得分
    GOLD_SCORE: 50,           // 金币气球得分
    MIN_RADIUS: 30,         // 最小气球半径
    MAX_RADIUS: 50,         // 最大气球半径
    BASE_SPAWN_INTERVAL: 800, // 基础生成间隔（毫秒）
    MIN_SPAWN_INTERVAL: 200,  // 最小生成间隔
    GRAVITY: 0.15,          // 重力加速度
    INITIAL_SPEED: 1.5,     // 初始下落速度
    WOBBLE_AMPLITUDE: 2,    // 左右摇摆幅度
    WOBBLE_SPEED: 0.05,     // 摇摆速度
    LAST_SECONDS_BOOST: 5,  // 最后几秒加速
    GOLD_BALLOON_COUNT: 3,       // 金币气球数量
    BOMB_BALLOON_MIN: 2,         // 炸弹气球最小数量
    BOMB_BALLOON_MAX: 3,         // 炸弹气球最大数量
};

// 气球类
class Balloon {
    constructor(canvas, type = 'normal') {
        this.canvas = canvas;
        this.type = type;
        this.radius = CONFIG.MIN_RADIUS + Math.random() * (CONFIG.MAX_RADIUS - CONFIG.MIN_RADIUS);
        this.x = this.radius + Math.random() * (canvas.width - this.radius * 2);
        this.y = -this.radius * 2;

        // 根据类型设置颜色和属性
        if (type === 'gold') {
            this.color = '#FFD700';
            this.isGold = true;
        } else if (type === 'bomb') {
            this.color = '#2C2C2C';
            this.isBomb = true;
        } else {
            this.color = MORANDI_COLORS[Math.floor(Math.random() * MORANDI_COLORS.length)];
            this.isGold = false;
            this.isBomb = false;
        }

        this.speed = CONFIG.INITIAL_SPEED + Math.random() * 0.5;
        this.wobbleOffset = Math.random() * Math.PI * 2;
        this.wobbleDirection = Math.random() > 0.5 ? 1 : -1;
        this.popped = false;
        this.popProgress = 0;
    }

    update(time) {
        if (this.popped) {
            this.popProgress += 0.2;
            return this.popProgress >= 1;
        }

        // 重力加速
        this.speed += CONFIG.GRAVITY * 0.1;

        // 下落
        this.y += this.speed;

        // 左右摇摆
        const wobble = Math.sin(time * CONFIG.WOBBLE_SPEED + this.wobbleOffset) * CONFIG.WOBBLE_AMPLITUDE;
        this.x += wobble * this.wobbleDirection;

        // 边界限制
        if (this.x < this.radius) this.x = this.radius;
        if (this.x > this.canvas.width - this.radius) this.x = this.canvas.width - this.radius;

        // 超出屏幕底部
        return this.y > this.canvas.height + this.radius;
    }

    draw(ctx) {
        if (this.popped) {
            this.drawPopped(ctx);
        } else {
            this.drawNormal(ctx);
        }
    }

    drawNormal(ctx) {
        ctx.save();

        // 气球主体（椭圆形）
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.radius * 0.85, this.radius, 0, 0, Math.PI * 2);

        // 渐变填充
        const gradient = ctx.createRadialGradient(
            this.x - this.radius * 0.3,
            this.y - this.radius * 0.3,
            0,
            this.x,
            this.y,
            this.radius
        );

        if (this.isGold) {
            gradient.addColorStop(0, '#FFF8DC');
            gradient.addColorStop(0.7, '#FFD700');
            gradient.addColorStop(1, '#CC9900');
        } else if (this.isBomb) {
            gradient.addColorStop(0, '#4A4A4A');
            gradient.addColorStop(0.7, '#2C2C2C');
            gradient.addColorStop(1, '#1A1A1A');
        } else {
            gradient.addColorStop(0, this.lightenColor(this.color, 30));
            gradient.addColorStop(0.7, this.color);
            gradient.addColorStop(1, this.darkenColor(this.color, 20));
        }

        ctx.fillStyle = gradient;
        ctx.fill();

        // 金币气球绘制金币图标
        if (this.isGold) {
            this.drawGoldIcon(ctx);
        }

        // 炸弹气球绘制炸弹图标
        if (this.isBomb) {
            this.drawBombIcon(ctx);
        }

        // 气球底部三角
        ctx.beginPath();
        ctx.moveTo(this.x - 8, this.y + this.radius - 2);
        ctx.lineTo(this.x + 8, this.y + this.radius - 2);
        ctx.lineTo(this.x, this.y + this.radius + 12);
        ctx.closePath();
        ctx.fillStyle = this.isBomb ? '#1a1a1' : this.darkenColor(this.color, 15);
        ctx.fill();

        // 绳子
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.radius + 12);
        ctx.quadraticCurveTo(
            this.x + 5,
            this.y + this.radius + 30,
            this.x - 3,
            this.y + this.radius + 45
        );
        ctx.strokeStyle = 'rgba(150, 130, 120, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 高光
        ctx.beginPath();
        ctx.ellipse(
            this.x - this.radius * 0.25,
            this.y - this.radius * 0.3,
            this.radius * 0.2,
            this.radius * 0.15,
            -0.5,
            0,
            Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();

        ctx.restore();
    }

    drawGoldIcon(ctx) {
        // 金币符号 💰
        ctx.fillStyle = '#FFD700';
        ctx.font = 'Arial';
        ctx.fontWeight = 'bold';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💰', this.x, this.y - this.radius * 0.2);
    }

    drawBombIcon(ctx) {
        // 炸弹符号 💣
        ctx.fillStyle = '#1a1a1';
        ctx.font = 'Arial';
        ctx.fontWeight = 'bold';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', this.x, this.y - this.radius * 0.2);
    }

    drawPopped(ctx) {
        const scale = 1 + this.popProgress * 0.5;
        const alpha = 1 - this.popProgress;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(this.x, this.y);
        ctx.scale(scale, scale);

        // 绘制爆炸碎片
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const distance = this.popProgress * this.radius;
            ctx.beginPath();
            ctx.arc(
                Math.cos(angle) * distance,
                Math.sin(angle) * distance,
                5 * (1 - this.popProgress),
                0,
                Math.PI * 2
            );
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        ctx.restore();
    }

    lightenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
    }

    darkenColor(color, percent) {
        const num = parseInt(color.slice(1), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
    }

    containsPoint(px, py) {
        const dx = px - this.x;
        const dy = py - this.y;
        return (dx * dx) / (this.radius * 0.85 * this.radius * 0.85) +
               (dy * dy) / (this.radius * this.radius) <= 1;
    }
}

// 金币粒子类
class GoldCoin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 15;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = -Math.random() * 3 - 1;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 5;
        this.gravity = 0.3;
        this.alpha = 1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.rotation += this.rotationSpeed;
        this.alpha -= 0.02;
        return this.y > this.canvas?.height + 50 || this.alpha <= 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.globalAlpha = this.alpha;

        // 绘制金币
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = '#FFD700';
        ctx.fill();

        // 绘制金币内部高光
        ctx.beginPath();
        ctx.arc(-3, -3, this.size * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF8DC';
        ctx.fill();

        // 绘制 $ 符号
        ctx.fillStyle = '#B8860B';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 3);

        ctx.restore();
    }
}

// 彩带粒子类
class Confetti {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = 4 + Math.random() * 4;
        this.speedX = (Math.random() - 0.5) * 8;
        this.speedY = -Math.random() * 5 - 2;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 10;
        this.gravity = 0.2;
        this.life = 1;
        this.decay = 0.02 + Math.random() * 0.02;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.speedX *= 0.99;
        this.rotation += this.rotationSpeed;
        this.life -= this.decay;
        return this.life <= 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
        ctx.restore();
    }
}

// 爆炸特效类
class Explosion {
    constructor(x, y, canvas) {
        this.x = x;
        this.y = y;
        this.canvas = canvas;
        this.progress = 0;
        this.duration = 1.5; // 特效持续时间
        this.particles = [];
        this.shockwaves = [];

        // 创建爆炸粒子
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 5 + Math.random() * 15;
            this.particles.push({
                x: x,
                y: y,
                speedX: Math.cos(angle) * speed,
                speedY: Math.sin(angle) * speed,
                size: 3 + Math.random() * 8,
                color: this.getExplosionColor(),
                life: 1,
                decay: 0.02 + Math.random() * 0.03
            });
        }

        // 创建冲击波
        for (let i = 0; i < 3; i++) {
            this.shockwaves.push({
                radius: 0,
                maxRadius: Math.max(canvas.width, canvas.height) * 0.8,
                alpha: 0.8 - i * 0.2,
                delay: i * 0.1
            });
        }
    }

    getExplosionColor() {
        const colors = [
            '#FF4500', // 橙红
            '#FF6B35', // 橙色
            '#FFD700', // 金色
            '#FF0000', // 红色
            '#FF8C00', // 深橙
            '#FFFF00', // 黄色
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.progress += 0.016 / this.duration;

        // 更新粒子
        this.particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedY += 0.3; // 重力
            p.speedX *= 0.98;
            p.life -= p.decay;
        });

        // 更新冲击波
        this.shockwaves.forEach(sw => {
            if (this.progress > sw.delay) {
                sw.radius += 30;
                sw.alpha *= 0.95;
            }
        });

        return this.progress >= 1;
    }

    draw(ctx) {
        // 绘制闪光效果
        if (this.progress < 0.3) {
            const flashAlpha = (0.3 - this.progress) / 0.3;
            ctx.fillStyle = `rgba(255, 200, 100, ${flashAlpha * 0.8})`;
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        // 绘制冲击波
        this.shockwaves.forEach(sw => {
            if (sw.radius > 0 && sw.alpha > 0.01) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, sw.radius, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255, 100, 50, ${sw.alpha})`;
                ctx.lineWidth = 8;
                ctx.stroke();
            }
        });

        // 绘制爆炸核心
        if (this.progress < 0.5) {
            const coreSize = 100 * (1 - this.progress * 2);
            const gradient = ctx.createRadialGradient(
                this.x, this.y, 0,
                this.x, this.y, coreSize
            );
            gradient.addColorStop(0, 'rgba(255, 255, 200, 0.9)');
            gradient.addColorStop(0.3, 'rgba(255, 150, 50, 0.7)');
            gradient.addColorStop(0.7, 'rgba(255, 50, 0, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');

            ctx.beginPath();
            ctx.arc(this.x, this.y, coreSize, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        }

        // 绘制粒子
        this.particles.forEach(p => {
            if (p.life > 0) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.life;
                ctx.fill();
                ctx.globalAlpha = 1;
            }
        });
    }
}

// 碎片类（屏幕碎片效果）
class ScreenDebris {
    constructor(canvas) {
        this.canvas = canvas;
        this.pieces = [];

        // 创建屏幕碎片
        const cols = 8;
        const rows = 12;
        const pieceWidth = canvas.width / cols;
        const pieceHeight = canvas.height / rows;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                this.pieces.push({
                    x: col * pieceWidth,
                    y: row * pieceHeight,
                    width: pieceWidth,
                    height: pieceHeight,
                    rotation: 0,
                    rotationSpeed: (Math.random() - 0.5) * 0.3,
                    speedX: (col - cols / 2) * 3 + (Math.random() - 0.5) * 10,
                    speedY: (row - rows / 2) * 3 + Math.random() * 5,
                    gravity: 0.5,
                    alpha: 1
                });
            }
        }
    }

    update() {
        let allDead = true;
        this.pieces.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedY += p.gravity;
            p.rotation += p.rotationSpeed;
            p.alpha -= 0.015;
            if (p.alpha > 0) allDead = false;
        });
        return allDead;
    }

    draw(ctx) {
        this.pieces.forEach(p => {
            if (p.alpha > 0) {
                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
                ctx.rotate(p.rotation);

                // 绘制碎片（深色背景）
                ctx.fillStyle = '#333';
                ctx.fillRect(-p.width / 2, -p.height / 2, p.width - 1, p.height - 1);

                // 添加裂纹效果
                ctx.strokeStyle = '#555';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-p.width / 2, -p.height / 2);
                ctx.lineTo(p.width / 2, p.height / 2);
                ctx.stroke();

                ctx.restore();
            }
        });
    }
}

// 游戏主类
class Game {
    constructor() {
        // DOM 元素
        this.coverPage = document.getElementById('cover-page');
        this.gamePage = document.getElementById('game-page');
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.goBtn = document.getElementById('go-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.modal = document.getElementById('game-over-modal');
        this.scoreDisplay = document.getElementById('current-score');
        this.timerDisplay = document.getElementById('timer');
        this.highScoreDisplay = document.getElementById('high-score');
        this.finalScoreDisplay = document.getElementById('final-score');
        this.bestScoreDisplay = document.getElementById('best-score');

        // 游戏状态
        this.balloons = [];
        this.confetti = [];
        this.goldCoins = [];
        this.explosions = [];
        this.screenDebris = null;
        this.score = 0;
        this.timeLeft = CONFIG.GAME_DURATION;
        this.highScore = this.loadHighScore();
        this.isRunning = false;
        this.isGameOver = false;  // 防止重复结束游戏
        this.lastSpawnTime = 0;
        this.frameCount = 0;
        this.animationFrameId = null;
        this.timerInterval = null;

        // 屏幕震动效果
        this.shakeIntensity = 0;
        this.shakeDecay = 0.9;

        // 特殊气球追踪
        this.goldBalloonsSpawned = 0;
        this.bombBalloonsSpawned = 0;

        // 初始化
        this.init();
    }

    init() {
        // 设置画布大小
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // 显示最高分
        this.highScoreDisplay.textContent = this.highScore;

        // 绑定事件
        this.goBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.startGame());

        // 触摸/点击事件
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.handleClick({ clientX: touch.clientX, clientY: touch.clientY });
        }, { passive: false });

        // 绘制初始状态
        this.drawBackground();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    loadHighScore() {
        return parseInt(localStorage.getItem('balloonHighScore') || '0', 10);
    }

    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('balloonHighScore', this.highScore.toString());
        }
    }

    startGame() {
        // 先停止之前的游戏循环和定时器，防止重复
        this.stopGameLoop();
        this.stopTimer();

        // 初始化音频
        audioManager.init();
        audioManager.playBGM();

        // 隐藏封面和弹窗，显示游戏页面
        this.coverPage.classList.remove('active');
        this.modal.classList.remove('show');
        this.gamePage.classList.add('active');

        // 重置游戏状态
        this.balloons = [];
        this.confetti = [];
        this.goldCoins = [];
        this.explosions = [];
        this.screenDebris = null;
        this.score = 0;
        this.timeLeft = CONFIG.GAME_DURATION;
        this.isRunning = true;
        this.isGameOver = false;
        this.lastSpawnTime = 0;
        this.frameCount = 0;
        this.shakeIntensity = 0;

        // 重置特殊气球计数
        this.goldBalloonsSpawned = 0;
        this.bombBalloonsSpawned = 0;

        // 更新显示
        this.scoreDisplay.textContent = '0';
        this.timerDisplay.textContent = CONFIG.GAME_DURATION;
        this.highScoreDisplay.textContent = this.highScore;

        // 开始游戏循环
        this.lastTime = performance.now();
        this.gameLoop();
        this.startTimer();
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            // 检查游戏是否仍在运行
            if (!this.isRunning || this.isGameOver) {
                this.stopTimer();
                return;
            }

            this.timeLeft--;
            this.timerDisplay.textContent = this.timeLeft;

            if (this.timeLeft <= 0) {
                this.endGame(false); // 正常结束
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    stopGameLoop() {
        this.isRunning = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    endGame(byBomb = false) {
        // 防止重复调用
        if (this.isGameOver) return;
        this.isGameOver = true;

        // 停止定时器
        this.stopTimer();

        // 如果不是炸弹爆炸，正常停止游戏
        if (!byBomb) {
            this.stopGameLoop();
            audioManager.stopBGM();
            audioManager.playGameOverSound();
        }

        // 保存最高分
        this.saveHighScore();

        // 延迟显示弹窗（炸弹爆炸时让特效先播放）
        const delay = byBomb ? 1800 : 100;
        setTimeout(() => {
            // 显示结束弹窗
            this.finalScoreDisplay.textContent = this.score;
            this.bestScoreDisplay.textContent = this.highScore;
            this.modal.classList.add('show');
        }, delay);
    }

    handleClick(e) {
        if (!this.isRunning) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // 检查是否点击到气球（从上往下检查，最上面的优先）
        for (let i = this.balloons.length - 1; i >= 0; i--) {
            const balloon = this.balloons[i];
            if (!balloon.popped && balloon.containsPoint(x, y)) {
                if (balloon.isBomb) {
                    // 点击到炸弹，触发爆炸特效
                    balloon.popped = true;
                    this.triggerExplosion(balloon.x, balloon.y);
                    // 延迟结束游戏，让特效先播放
                    setTimeout(() => {
                        this.endGame(true);
                    }, 1500);
                } else {
                    this.popBalloon(balloon, i);
                }
                break;
            }
        }
    }

    triggerExplosion(x, y) {
        // 创建爆炸特效
        this.explosions.push(new Explosion(x, y, this.canvas));

        // 创建屏幕碎片效果
        this.screenDebris = new ScreenDebris(this.canvas);

        // 触发屏幕震动
        this.shakeIntensity = 25;

        // 播放爆炸音效
        audioManager.playExplosionSound();

        // 停止背景音乐
        audioManager.stopBGM();
    }

    popBalloon(balloon, index) {
        balloon.popped = true;

        if (balloon.isGold) {
            // 金币气球：加50分并掉落金币
            this.score += CONFIG.GOLD_SCORE;
            this.spawnGoldCoins(balloon.x, balloon.y);
        } else {
            // 普通气球：加10分
            this.score += CONFIG.SCORE_PER_BALLOON;
        }

        this.scoreDisplay.textContent = this.score;

        // 播放音效
        audioManager.createPopSound();

        // 生成彩带
        for (let i = 0; i < 15; i++) {
            this.confetti.push(new Confetti(balloon.x, balloon.y, balloon.color));
        }
    }

    spawnGoldCoins(x, y) {
        // 生成一串金币
        for (let i = 0; i < 8; i++) {
            const coin = new GoldCoin(
                x + (Math.random() - 0.5) * 40,
                y - 20 - i * 15
            );
            this.goldCoins.push(coin);
        }
    }

    spawnBalloon() {
        const now = performance.now();

        // 计算生成间隔（最后5秒加速）
        let spawnInterval = CONFIG.BASE_SPAWN_INTERVAL;
        if (this.timeLeft <= CONFIG.LAST_SECONDS_BOOST) {
            spawnInterval = CONFIG.MIN_SPAWN_INTERVAL +
                (CONFIG.BASE_SPAWN_INTERVAL - CONFIG.MIN_SPAWN_INTERVAL) *
                (this.timeLeft / CONFIG.LAST_SECONDS_BOOST);
        }

        // 随机化间隔
        spawnInterval *= 0.5 + Math.random();

        if (now - this.lastSpawnTime > spawnInterval) {
            // 决定气球类型
            let type = 'normal';
            const rand = Math.random();

            // 优先生成金币气球（确保每局有金币气球）
            if (this.goldBalloonsSpawned < CONFIG.GOLD_BALLOON_COUNT && rand < 0.15) {
                type = 'gold';
                this.goldBalloonsSpawned++;
            }
            // 然后生成炸弹气球（确保每局有炸弹气球）
            else if (this.bombBalloonsSpawned < CONFIG.BOMB_BALLOON_MAX && rand < 0.10) {
                type = 'bomb';
                this.bombBalloonsSpawned++;
            }

            this.balloons.push(new Balloon(this.canvas, type));
            this.lastSpawnTime = now;

            // 最后5秒额外生成
            if (this.timeLeft <= CONFIG.LAST_SECONDS_BOOST && Math.random() > 0.5) {
                this.balloons.push(new Balloon(this.canvas));
            }
        }
    }

    drawBackground() {
        const ctx = this.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#E8F4F8');
        gradient.addColorStop(0.4, '#F0E8E4');
        gradient.addColorStop(1, '#FDF5F0');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制云朵效果
        this.drawClouds();
    }

    drawClouds() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';

        // 简单的云朵形状
        const clouds = [
            { x: this.canvas.width * 0.1, y: 80, scale: 1 },
            { x: this.canvas.width * 0.7, y: 120, scale: 0.8 },
            { x: this.canvas.width * 0.4, y: 60, scale: 0.6 },
        ];

        clouds.forEach(cloud => {
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, 30 * cloud.scale, 0, Math.PI * 2);
            ctx.arc(cloud.x + 25 * cloud.scale, cloud.y - 10 * cloud.scale, 25 * cloud.scale, 0, Math.PI * 2);
            ctx.arc(cloud.x + 50 * cloud.scale, cloud.y, 20 * cloud.scale, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    gameLoop() {
        // 检查是否已结束（但允许爆炸特效继续播放）
        if (this.isGameOver && this.explosions.length === 0 && !this.screenDebris) {
            this.animationFrameId = null;
            return;
        }

        try {
            this.frameCount++;

            // 应用屏幕震动
            this.ctx.save();
            if (this.shakeIntensity > 0.5) {
                const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
                const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
                this.ctx.translate(shakeX, shakeY);
                this.shakeIntensity *= this.shakeDecay;
            }

            // 清空画布并绘制背景
            this.drawBackground();

            // 只在游戏运行时生成新气球和更新气球
            if (this.isRunning && !this.isGameOver) {
                // 生成新气球
                this.spawnBalloon();

                // 更新和绘制气球
                this.balloons = this.balloons.filter(balloon => {
                    if (!this.isRunning) return false;
                    try {
                        const shouldRemove = balloon.update(this.frameCount);
                        balloon.draw(this.ctx);
                        return !shouldRemove;
                    } catch (e) {
                        console.error('Balloon error:', e);
                        return false;
                    }
                });
            }

            // 更新和绘制彩带
            this.confetti = this.confetti.filter(c => {
                try {
                    const shouldRemove = c.update();
                    c.draw(this.ctx);
                    return !shouldRemove;
                } catch (e) {
                    return false;
                }
            });

            // 更新和绘制金币
            this.goldCoins = this.goldCoins.filter(coin => {
                try {
                    coin.canvas = this.canvas;
                    const shouldRemove = coin.update();
                    coin.draw(this.ctx);
                    return !shouldRemove;
                } catch (e) {
                    return false;
                }
            });

            // 更新和绘制爆炸特效
            this.explosions = this.explosions.filter(exp => {
                try {
                    const shouldRemove = exp.update();
                    exp.draw(this.ctx);
                    return !shouldRemove;
                } catch (e) {
                    return false;
                }
            });

            // 更新和绘制屏幕碎片
            if (this.screenDebris) {
                const debrisDone = this.screenDebris.update();
                this.screenDebris.draw(this.ctx);
                if (debrisDone) {
                    this.screenDebris = null;
                }
            }

            this.ctx.restore();

            // 继续游戏循环
            if (this.isRunning || this.explosions.length > 0 || this.screenDebris) {
                this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
            } else {
                this.animationFrameId = null;
            }
        } catch (e) {
            console.error('GameLoop error:', e);
            if (this.isRunning || this.explosions.length > 0 || this.screenDebris) {
                this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
            }
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
