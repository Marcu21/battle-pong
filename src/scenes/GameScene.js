import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    create() {
        this.leftColor = 0xef4444;
        this.rightColor = 0x3b82f6;
        this.ballTrailColor = 0xffffff;

        this.width = this.scale.width;
        this.height = this.scale.height;

        this.maxScore = 5;
        this.basePaddleSpeed = 420;
        this.ballBaseSpeed = 360;
        this.scoreLeft = 0;
        this.scoreRight = 0;

        this.activePowerUp = null;
        this.powerUpTimer = null;
        this.effectTimer = null;

        this.isRoundActive = false;
        this.isCountdownRunning = false;
        this.isGoalSequenceRunning = false;

        this.createTextures();
        this.createBackground();
        this.createField();
        this.createGameObjects();
        this.createCollisions();
        this.createInputs();
        this.createUI();

        this.startPowerUpSpawner();
        this.startRoundCountdown(Phaser.Math.Between(0, 1) === 0 ? -1 : 1, true);
    }

    createTextures() {
        if (!this.textures.exists('paddle-left')) {
            const g = this.add.graphics();

            // PADDLES
            g.fillStyle(this.leftColor, 1);
            g.fillRoundedRect(0, 0, 20, 110, 8);
            g.lineStyle(2, 0xffffff, 0.28);
            g.strokeRoundedRect(0, 0, 20, 110, 8);
            g.generateTexture('paddle-left', 20, 110);
            g.clear();

            g.fillStyle(this.rightColor, 1);
            g.fillRoundedRect(0, 0, 20, 110, 8);
            g.lineStyle(2, 0xffffff, 0.28);
            g.strokeRoundedRect(0, 0, 20, 110, 8);
            g.generateTexture('paddle-right', 20, 110);
            g.clear();

            // BALL
            g.fillStyle(0xffffff, 1);
            g.fillCircle(16, 16, 12);
            g.fillStyle(0xffffff, 0.22);
            g.fillCircle(12, 11, 5);
            g.lineStyle(2, 0xdbeafe, 0.85);
            g.strokeCircle(16, 16, 12);
            g.generateTexture('ball', 32, 32);
            g.clear();

            const createPowerUpTexture = (key, color, iconType) => {
                g.clear();

                g.fillStyle(color, 0.10);
                g.fillCircle(32, 32, 28);

                g.fillStyle(color, 0.18);
                g.fillCircle(32, 32, 24);

                g.fillStyle(0x0f172a, 0.95);
                g.fillCircle(32, 32, 18);

                g.lineStyle(4, color, 1);
                g.strokeCircle(32, 32, 18);

                g.lineStyle(2, 0xffffff, 0.20);
                g.strokeCircle(32, 32, 13);

                g.fillStyle(0xffffff, 0.16);
                g.fillEllipse(27, 24, 14, 8);

                g.lineStyle(4, color, 1);

                if (iconType === 'grow') {
                    g.lineBetween(32, 22, 32, 42);
                    g.lineBetween(32, 22, 27, 27);
                    g.lineBetween(32, 22, 37, 27);
                    g.lineBetween(32, 42, 27, 37);
                    g.lineBetween(32, 42, 37, 37);
                }

                if (iconType === 'shrink') {
                    g.lineBetween(32, 25, 32, 39);
                    g.lineBetween(27, 30, 32, 25);
                    g.lineBetween(37, 30, 32, 25);
                    g.lineBetween(27, 34, 32, 39);
                    g.lineBetween(37, 34, 32, 39);
                }

                if (iconType === 'fast') {
                    g.beginPath();
                    g.moveTo(28, 20);
                    g.lineTo(36, 20);
                    g.lineTo(31, 30);
                    g.lineTo(38, 30);
                    g.lineTo(27, 44);
                    g.lineTo(30, 34);
                    g.lineTo(24, 34);
                    g.closePath();
                    g.strokePath();
                }

                if (iconType === 'slow') {
                    g.lineBetween(32, 21, 32, 43);
                    g.lineBetween(21, 32, 43, 32);
                    g.lineBetween(24, 24, 40, 40);
                    g.lineBetween(24, 40, 40, 24);
                }

                g.generateTexture(key, 64, 64);
                g.clear();
            };

            createPowerUpTexture('power-grow', 0x22c55e, 'grow');
            createPowerUpTexture('power-shrink', 0xec4899, 'shrink');
            createPowerUpTexture('power-fast', 0xf59e0b, 'fast');
            createPowerUpTexture('power-slow', 0x3b82f6, 'slow');

            g.destroy();
        }
    }

    createBackground() {
        this.bgBase = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, 0x08111f)
            .setDepth(-50);

        this.bgCenterGlow = this.add.circle(this.width / 2, this.height / 2, 160, 0x93c5fd, 0.06)
            .setDepth(-48);

        this.bgGlowLeft = this.add.circle(this.width * 0.2, this.height / 2, 150, this.leftColor, 0.02)
            .setDepth(-49);

        this.bgGlowRight = this.add.circle(this.width * 0.8, this.height / 2, 150, this.rightColor, 0.02)
            .setDepth(-49);

        this.bgLines = [];
        for (let i = 0; i < 6; i++) {
            const x = Phaser.Math.Between(80, this.width / 2 - 120);
            const y = Phaser.Math.Between(50, this.height - 50);
            const w = Phaser.Math.Between(60, 140);
            const angle = Phaser.Math.Between(-35, 35);

            const leftLine = this.add.rectangle(x, y, w, 2, 0xffffff, 0.035)
                .setAngle(angle)
                .setDepth(-47);

            const rightLine = this.add.rectangle(this.width - x, y, w, 2, 0xffffff, 0.035)
                .setAngle(-angle)
                .setDepth(-47);

            this.bgLines.push(leftLine, rightLine);
        }

        this.ambientDots = [];
        for (let i = 0; i < 12; i++) {
            const x = Phaser.Math.Between(30, this.width / 2 - 40);
            const y = Phaser.Math.Between(30, this.height - 30);
            const radius = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.04, 0.12);
            const vx = Phaser.Math.FloatBetween(-0.12, 0.12);
            const vy = Phaser.Math.FloatBetween(-0.08, 0.08);

            const leftDot = this.add.circle(x, y, radius, 0xffffff, alpha).setDepth(-46);
            leftDot.vx = vx;
            leftDot.vy = vy;
            leftDot.mirror = null;

            const rightDot = this.add.circle(this.width - x, y, radius, 0xffffff, alpha).setDepth(-46);
            rightDot.vx = -vx;
            rightDot.vy = vy;
            rightDot.mirror = leftDot;

            leftDot.mirror = rightDot;

            this.ambientDots.push(leftDot, rightDot);
        }
    }

    createField() {
        for (let y = 20; y < this.height; y += 40) {
            this.add.rectangle(this.width / 2, y, 6, 22, 0xffffff, 0.18).setDepth(-10);
        }

        this.physics.world.setBounds(0, 0, this.width, this.height);

        this.topWall = this.add.rectangle(this.width / 2, -10, this.width, 20, 0xffffff, 0);
        this.bottomWall = this.add.rectangle(this.width / 2, this.height + 10, this.width, 20, 0xffffff, 0);

        this.physics.add.existing(this.topWall, true);
        this.physics.add.existing(this.bottomWall, true);
    }

    createGameObjects() {
        this.leftPaddle = this.physics.add.image(20, this.height / 2, 'paddle-left')
            .setImmovable(true)
            .setDepth(10);

        this.rightPaddle = this.physics.add.image(this.width - 20, this.height / 2, 'paddle-right')
            .setImmovable(true)
            .setDepth(10);

        this.leftPaddle.body.allowGravity = false;
        this.rightPaddle.body.allowGravity = false;

        this.ballGlow = this.add.circle(this.width / 2, this.height / 2, 18, 0x93c5fd, 0.12)
            .setDepth(8);

        this.ball = this.physics.add.image(this.width / 2, this.height / 2, 'ball')
            .setDepth(12);

        this.ball.setCollideWorldBounds(false);
        this.ball.setBounce(1, 1);
        this.ball.body.allowGravity = false;
        this.ball.setScale(1);
    }

    createCollisions() {
        this.physics.add.collider(this.ball, this.topWall);
        this.physics.add.collider(this.ball, this.bottomWall);

        this.physics.add.collider(this.ball, this.leftPaddle, this.handlePaddleHit, null, this);
        this.physics.add.collider(this.ball, this.rightPaddle, this.handlePaddleHit, null, this);
    }

    createInputs() {
        this.keys = this.input.keyboard.addKeys({
            w: Phaser.Input.Keyboard.KeyCodes.W,
            s: Phaser.Input.Keyboard.KeyCodes.S,
            up: Phaser.Input.Keyboard.KeyCodes.UP,
            down: Phaser.Input.Keyboard.KeyCodes.DOWN
        });
    }

    createUI() {
        this.leftPanel = this.add.rectangle(this.width * 0.21, 36, 120, 42, 0x111827, 0.55)
            .setStrokeStyle(2, this.leftColor, 0.65)
            .setDepth(30);

        this.rightPanel = this.add.rectangle(this.width * 0.79, 36, 120, 42, 0x111827, 0.55)
            .setStrokeStyle(2, this.rightColor, 0.65)
            .setDepth(30);

        this.leftLabel = this.add.text(this.width * 0.21, 20, 'RED', {
            fontSize: '12px',
            color: '#fca5a5',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0.5).setDepth(31);

        this.rightLabel = this.add.text(this.width * 0.79, 20, 'BLUE', {
            fontSize: '12px',
            color: '#93c5fd',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0.5).setDepth(31);

        this.leftScoreText = this.add.text(this.width * 0.21, 38, '0', {
            fontSize: '26px',
            color: '#ef4444',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0.5).setDepth(31);

        this.rightScoreText = this.add.text(this.width * 0.79, 38, '0', {
            fontSize: '26px',
            color: '#3b82f6',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0.5).setDepth(31);

        this.powerBadge = this.add.rectangle(this.width / 2, 20, 180, 24, 0x0f172a, 0.45)
            .setStrokeStyle(2, 0xfacc15, 0.7)
            .setDepth(30);

        this.powerText = this.add.text(this.width / 2, 20, 'No active power-up', {
            fontSize: '12px',
            color: '#f8fafc',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(31);

        const controlsY = this.height - 24;

        this.controlsTextLeft = this.add.text(this.width / 2 - 85, controlsY, 'P1: W / S', {
            fontSize: '16px',
            color: '#ef4444',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(30);

        this.controlsTextRight = this.add.text(this.width / 2 + 85, controlsY, 'P2: ↑ / ↓', {
            fontSize: '16px',
            color: '#3b82f6',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(30);

        this.centerAnnouncement = this.add.text(this.width / 2, this.height / 2 - 20, '', {
            fontSize: '44px',
            color: '#ffffff',
            fontStyle: 'bold',
            align: 'center',
            stroke: '#020617',
            strokeThickness: 6
        }).setOrigin(0.5).setDepth(50).setAlpha(0);

        this.speedText = this.add.text(this.width / 2, 48, '', {
            fontSize: '14px',
            color: '#93c5fd',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(31).setAlpha(0.9);
    }

    startPowerUpSpawner() {
        this.powerUpTimer = this.time.addEvent({
            delay: 7000,
            callback: this.spawnPowerUp,
            callbackScope: this,
            loop: true
        });
    }

    clampPaddlesToScreen() {
        const leftHalf = this.leftPaddle.displayHeight / 2;
        const rightHalf = this.rightPaddle.displayHeight / 2;

        this.leftPaddle.y = Phaser.Math.Clamp(this.leftPaddle.y, leftHalf, this.height - leftHalf);
        this.rightPaddle.y = Phaser.Math.Clamp(this.rightPaddle.y, rightHalf, this.height - rightHalf);
    }

    spawnPowerUp() {
        if (this.activePowerUp || this.isGoalSequenceRunning) {
            return;
        }

        const types = [
            { key: 'grow', texture: 'power-grow', label: 'Bigger Paddle', color: 0x22c55e },
            { key: 'shrinkEnemy', texture: 'power-shrink', label: 'Smaller Enemy', color: 0xec4899 },
            { key: 'speedBall', texture: 'power-fast', label: 'Fast Ball', color: 0xf59e0b },
            { key: 'slowBall', texture: 'power-slow', label: 'Slow Ball', color: 0x3b82f6 }
        ];

        const selected = Phaser.Utils.Array.GetRandom(types);

        const x = this.width / 2;
        const y = Phaser.Math.Between(110, this.height - 110);

        const aura = this.add.circle(x, y, 26, selected.color, 0.12).setDepth(14);

        const powerUp = this.physics.add.image(x, y, selected.texture).setDepth(15);
        powerUp.typeKey = selected.key;
        powerUp.label = selected.label;
        powerUp.color = selected.color;
        powerUp.aura = aura;
        powerUp.body.allowGravity = false;
        powerUp.setImmovable(true);
        powerUp.setScale(0.92);

        this.activePowerUp = powerUp;

        powerUp.setAlpha(0);
        powerUp.setScale(0.6);
        aura.setAlpha(0);

        this.tweens.add({
            targets: [powerUp, aura],
            alpha: 1,
            duration: 250,
            ease: 'Quad.easeOut'
        });

        this.tweens.add({
            targets: powerUp,
            scaleX: 1.03,
            scaleY: 1.03,
            duration: 1100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.tweens.add({
            targets: powerUp,
            angle: 360,
            duration: 6000,
            repeat: -1,
            ease: 'Linear'
        });

        this.tweens.add({
            targets: aura,
            scaleX: 1.18,
            scaleY: 1.18,
            alpha: 0.22,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.physics.add.overlap(this.ball, powerUp, this.collectPowerUp, null, this);

        powerUp.despawnTimer = this.time.delayedCall(10000, () => {
            if (!powerUp.active) {
                return;
            }

            this.tweens.add({
                targets: [powerUp, aura],
                alpha: 0,
                scaleX: 0.6,
                scaleY: 0.6,
                duration: 180,
                onComplete: () => {
                    if (aura.active) aura.destroy();
                    if (powerUp.active) powerUp.destroy();

                    if (this.activePowerUp === powerUp) {
                        this.activePowerUp = null;
                    }
                }
            });
        });
    }

    playPowerUpPickupEffect(x, y, color) {
        const burst = this.add.circle(x, y, 16, color, 0.28).setDepth(40);
        burst.setStrokeStyle(4, color, 1);

        this.tweens.add({
            targets: burst,
            radius: 42,
            alpha: 0,
            duration: 220,
            ease: 'Quad.easeOut',
            onComplete: () => burst.destroy()
        });

        for (let i = 0; i < 10; i++) {
            const p = this.add.circle(x, y, Phaser.Math.Between(3, 5), color, 0.95).setDepth(40);
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const dist = Phaser.Math.Between(20, 42);

            this.tweens.add({
                targets: p,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scaleX: 0.2,
                scaleY: 0.2,
                duration: 260,
                ease: 'Quad.easeOut',
                onComplete: () => p.destroy()
            });
        }
    }

    collectPowerUp(ball, powerUp) {
        if (!powerUp || !powerUp.active) {
            return;
        }

        const owner = this.ball.body.velocity.x >= 0 ? 'left' : 'right';

        const pickupX = powerUp.x;
        const pickupY = powerUp.y;
        const pickupColor = powerUp.color || 0xffffff;

        this.playPowerUpPickupEffect(pickupX, pickupY, pickupColor);
        this.applyPowerUp(powerUp.typeKey, owner, powerUp.label, pickupColor);

        if (powerUp.despawnTimer) {
            powerUp.despawnTimer.remove(false);
        }

        if (powerUp.aura && powerUp.aura.active) {
            powerUp.aura.destroy();
        }

        powerUp.destroy();

        if (this.activePowerUp === powerUp) {
            this.activePowerUp = null;
        }
    }

    applyPowerUp(type, owner, label, color) {
        if (this.effectTimer) {
            this.effectTimer.remove(false);
        }

        this.clearTemporaryEffects();

        const ownerPaddle = owner === 'left' ? this.leftPaddle : this.rightPaddle;
        const enemyPaddle = owner === 'left' ? this.rightPaddle : this.leftPaddle;
        const ownerName = owner === 'left' ? 'P1' : 'P2';

        this.powerBadge.setStrokeStyle(2, color, 1);
        this.powerText.setText(`${ownerName}: ${label}`);
        this.powerText.setColor('#ffffff');

        this.showCenterBanner(`${label.toUpperCase()}!`, color);

        if (type === 'grow') {
            ownerPaddle.setDisplaySize(20, 170);
            ownerPaddle.body.setSize(20, 170, true);
        }

        if (type === 'shrinkEnemy') {
            enemyPaddle.setDisplaySize(20, 70);
            enemyPaddle.body.setSize(20, 70, true);
        }

        if (type === 'speedBall') {
            this.multiplyBallSpeed(1.5);
        }

        if (type === 'slowBall') {
            this.multiplyBallSpeed(0.5);
        }

        this.effectTimer = this.time.delayedCall(7000, () => {
            this.clearTemporaryEffects();
            this.powerText.setText('No active power-up');
            this.powerBadge.setStrokeStyle(2, 0xfacc15, 0.7);
        });
    }

    clearTemporaryEffects() {
        this.leftPaddle.setDisplaySize(20, 110);
        this.rightPaddle.setDisplaySize(20, 110);
        this.leftPaddle.body.setSize(20, 110, true);
        this.rightPaddle.body.setSize(20, 110, true);
    }

    multiplyBallSpeed(multiplier) {
        const vx = this.ball.body.velocity.x;
        const vy = this.ball.body.velocity.y;

        if (vx === 0 && vy === 0) {
            return;
        }

        const currentSpeed = Math.sqrt(vx * vx + vy * vy);
        const newSpeed = Math.min(currentSpeed * multiplier, 1200);

        const vec = new Phaser.Math.Vector2(vx, vy).normalize().scale(newSpeed);
        this.ball.setVelocity(vec.x, vec.y);
    }

    handlePaddleHit(ball, paddle) {
        if (!this.isRoundActive) {
            return;
        }

        const diff = ball.y - paddle.y;
        const normalized = Phaser.Math.Clamp(diff / (paddle.displayHeight / 2), -1, 1);

        const currentSpeed = Math.min(ball.body.velocity.length() * 1.03, 900);
        const direction = ball.x < this.width / 2 ? 1 : -1;

        ball.setVelocity(direction * currentSpeed, normalized * 360);

        this.ballTrailColor = paddle === this.leftPaddle ? this.leftColor : this.rightColor;

        this.playHitEffects(paddle, ball);
    }

    playHitEffects(paddle, ball) {
        const hitX = ball.x;
        const hitY = ball.y;
        const hitColor = paddle === this.leftPaddle ? this.leftColor : this.rightColor;

        this.cameras.main.shake(60, 0.0025);

        const baseScaleX = paddle.scaleX;
        const baseScaleY = paddle.scaleY;

        this.tweens.add({
            targets: paddle,
            scaleX: baseScaleX * 1.18,
            scaleY: baseScaleY * 0.96,
            duration: 70,
            yoyo: true,
            ease: 'Quad.easeOut'
        });

        this.tweens.add({
            targets: ball,
            scaleX: 1.35,
            scaleY: 0.72,
            duration: 80,
            yoyo: true,
            ease: 'Cubic.easeOut'
        });

        paddle.setTint(hitColor);
        this.time.delayedCall(90, () => {
            if (paddle.active) {
                paddle.clearTint();
            }
        });

        ball.setTint(hitColor);
        this.time.delayedCall(70, () => {
            if (ball.active) {
                ball.clearTint();
            }
        });

        const ring = this.add.circle(hitX, hitY, 10, hitColor, 0.35).setDepth(40);
        ring.setStrokeStyle(3, hitColor, 0.95);

        this.tweens.add({
            targets: ring,
            radius: 30,
            alpha: 0,
            duration: 180,
            ease: 'Quad.easeOut',
            onComplete: () => ring.destroy()
        });

        for (let i = 0; i < 6; i++) {
            const particle = this.add.circle(
                hitX,
                hitY,
                Phaser.Math.Between(2, 4),
                hitColor,
                0.95
            ).setDepth(40);

            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const distance = Phaser.Math.Between(12, 28);

            this.tweens.add({
                targets: particle,
                x: hitX + Math.cos(angle) * distance,
                y: hitY + Math.sin(angle) * distance,
                alpha: 0,
                scaleX: 0.2,
                scaleY: 0.2,
                duration: 220,
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }

    showCenterBanner(text, color) {
        this.centerAnnouncement.setText(text);
        this.centerAnnouncement.setColor('#ffffff');
        this.centerAnnouncement.setStroke('#020617', 6);
        this.centerAnnouncement.setScale(0.6);
        this.centerAnnouncement.setAlpha(1);

        this.tweens.add({
            targets: this.centerAnnouncement,
            scaleX: 1,
            scaleY: 1,
            alpha: 0,
            y: this.height / 2 - 55,
            duration: 850,
            ease: 'Cubic.easeOut',
            onStart: () => {
                this.centerAnnouncement.y = this.height / 2 - 20;
            }
        });

        const flash = this.add.circle(this.width / 2, this.height / 2, 60, color, 0.14).setDepth(49);
        this.tweens.add({
            targets: flash,
            radius: 220,
            alpha: 0,
            duration: 500,
            ease: 'Quad.easeOut',
            onComplete: () => flash.destroy()
        });
    }

    resetBall(direction) {
        this.clearTemporaryEffects();
        this.powerText.setText('No active power-up');
        this.powerBadge.setStrokeStyle(2, 0xfacc15, 0.7);

        if (this.activePowerUp) {
            if (this.activePowerUp.despawnTimer) {
                this.activePowerUp.despawnTimer.remove(false);
            }

            if (this.activePowerUp.aura && this.activePowerUp.aura.active) {
                this.activePowerUp.aura.destroy();
            }

            if (this.activePowerUp.active) {
                this.activePowerUp.destroy();
            }

            this.activePowerUp = null;
        }

        this.ball.setPosition(this.width / 2, this.height / 2);
        this.ball.setVelocity(0, 0);
        this.ballTrailColor = 0xffffff;

        if (direction !== 0) {
            const angle = Phaser.Math.Between(-45, 45);
            const velocity = this.physics.velocityFromAngle(angle, this.ballBaseSpeed);
            this.ball.setVelocity(velocity.x * direction, velocity.y);
        }
    }

    updateScoreUI() {
        this.leftScoreText.setText(this.scoreLeft);
        this.rightScoreText.setText(this.scoreRight);

        this.tweens.add({
            targets: [this.leftScoreText, this.rightScoreText],
            scaleX: 1.18,
            scaleY: 1.18,
            duration: 110,
            yoyo: true
        });
    }

    playGoalEffect(scoringSide) {
        const color = scoringSide === 'left' ? this.leftColor : this.rightColor;
        const label = scoringSide === 'left' ? 'PLAYER 1 SCORES!' : 'PLAYER 2 SCORES!';

        this.cameras.main.flash(160, 255, 255, 255, false);
        this.cameras.main.shake(120, 0.004);

        const overlay = this.add.rectangle(this.width / 2, this.height / 2, this.width, this.height, color, 0.18)
            .setDepth(45);

        this.tweens.add({
            targets: overlay,
            alpha: 0,
            duration: 280,
            onComplete: () => overlay.destroy()
        });

        this.showCenterBanner(label, color);

        for (let i = 0; i < 18; i++) {
            const particle = this.add.circle(this.ball.x, this.ball.y, Phaser.Math.Between(3, 6), color, 0.95).setDepth(45);
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const dist = Phaser.Math.Between(35, 110);

            this.tweens.add({
                targets: particle,
                x: this.ball.x + Math.cos(angle) * dist,
                y: this.ball.y + Math.sin(angle) * dist,
                alpha: 0,
                scaleX: 0.2,
                scaleY: 0.2,
                duration: Phaser.Math.Between(240, 420),
                ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }

    resetPaddlesForNextRound() {
        this.leftPaddle.setVelocityY(0);
        this.rightPaddle.setVelocityY(0);

        this.leftPaddle.y = this.height / 2;
        this.rightPaddle.y = this.height / 2;

        this.clearTemporaryEffects();
    }

    startRoundCountdown(direction, isInitial = false) {
        this.isRoundActive = false;
        this.isCountdownRunning = true;

        this.resetPaddlesForNextRound();
        this.resetBall(0);

        const steps = ['3', '2', '1', 'GO!'];
        let index = 0;

        const runStep = () => {
            const text = steps[index];
            const color = text === 'GO!' ? '#facc15' : '#ffffff';

            this.centerAnnouncement.setText(text);
            this.centerAnnouncement.setColor(color);
            this.centerAnnouncement.setScale(text === 'GO!' ? 0.7 : 0.55);
            this.centerAnnouncement.setAlpha(1);
            this.centerAnnouncement.y = this.height / 2 - 10;

            this.tweens.add({
                targets: this.centerAnnouncement,
                scaleX: text === 'GO!' ? 1.25 : 1.05,
                scaleY: text === 'GO!' ? 1.25 : 1.05,
                alpha: 0.08,
                duration: text === 'GO!' ? 450 : 380,
                ease: 'Cubic.easeOut'
            });

            if (text === 'GO!') {
                this.time.delayedCall(260, () => {
                    this.resetBall(direction);
                    this.isRoundActive = true;
                    this.isCountdownRunning = false;
                });
            } else {
                index++;
                this.time.delayedCall(500, runStep);
            }
        };

        if (isInitial) {
            this.time.delayedCall(350, runStep);
        } else {
            runStep();
        }
    }

    scorePoint(side) {
        if (this.isGoalSequenceRunning) {
            return;
        }

        this.isGoalSequenceRunning = true;
        this.isRoundActive = false;

        if (side === 'left') {
            this.scoreLeft++;
        } else {
            this.scoreRight++;
        }

        this.updateScoreUI();
        this.playGoalEffect(side);

        if (this.scoreLeft >= this.maxScore || this.scoreRight >= this.maxScore) {
            const winner = this.scoreLeft > this.scoreRight ? 'Player 1' : 'Player 2';

            this.time.delayedCall(700, () => {
                this.scene.start('GameOverScene', {
                    winner,
                    finalScore: `${this.scoreLeft} - ${this.scoreRight}`,
                    winnerColor: winner === 'Player 1' ? this.leftColor : this.rightColor
                });
            });

            return;
        }

        this.time.delayedCall(850, () => {
            this.isGoalSequenceRunning = false;
            this.startRoundCountdown(side === 'left' ? 1 : -1);
        });
    }

    handlePlayerMovement() {
        if (!this.isRoundActive) {
            this.leftPaddle.setVelocityY(0);
            this.rightPaddle.setVelocityY(0);
            return;
        }

        if (this.keys.w.isDown) {
            this.leftPaddle.setVelocityY(-this.basePaddleSpeed);
        } else if (this.keys.s.isDown) {
            this.leftPaddle.setVelocityY(this.basePaddleSpeed);
        } else {
            this.leftPaddle.setVelocityY(0);
        }

        if (this.keys.up.isDown) {
            this.rightPaddle.setVelocityY(-this.basePaddleSpeed);
        } else if (this.keys.down.isDown) {
            this.rightPaddle.setVelocityY(this.basePaddleSpeed);
        } else {
            this.rightPaddle.setVelocityY(0);
        }
    }

    updateBackgroundIntensity(ballSpeed) {
        const t = Phaser.Math.Clamp((ballSpeed - this.ballBaseSpeed) / 500, 0, 1);

        this.bgCenterGlow.setScale(1 + t * 0.4);
        this.bgCenterGlow.setAlpha(0.06 + t * 0.12);

        this.ballGlow.setRadius(18 + t * 10);
        this.ballGlow.setAlpha(0.12 + t * 0.18);

        this.speedText.setText(ballSpeed > 0 ? `Speed: ${Math.round(ballSpeed)}` : '');
        this.speedText.setAlpha(ballSpeed > 0 ? 0.9 : 0);
    }

    updateAmbientBackground() {
        for (const dot of this.ambientDots) {
            if (!dot.mirror || dot.x <= this.width / 2) {
                dot.x += dot.vx;
                dot.y += dot.vy;

                if (dot.x < 20) dot.x = this.width / 2 - 20;
                if (dot.x > this.width / 2 - 20) dot.x = 20;

                if (dot.y < 0) dot.y = this.height;
                if (dot.y > this.height) dot.y = 0;

                if (dot.mirror) {
                    dot.mirror.x = this.width - dot.x;
                    dot.mirror.y = dot.y;
                }
            }
        }
    }

    spawnBallTrail(ballSpeed) {
        const intensity = Phaser.Math.Clamp((ballSpeed - this.ballBaseSpeed) / 500, 0, 1);
        const radius = 5 + intensity * 4;
        const alpha = 0.14 + intensity * 0.16;
        const duration = 160 + intensity * 90;

        const trail = this.add.circle(this.ball.x, this.ball.y, radius, this.ballTrailColor, alpha).setDepth(9);

        this.tweens.add({
            targets: trail,
            alpha: 0,
            scaleX: 0.25,
            scaleY: 0.25,
            duration,
            onComplete: () => trail.destroy()
        });
    }

    update() {
        this.handlePlayerMovement();
        this.clampPaddlesToScreen();
        this.updateAmbientBackground();

        if (this.ballGlow) {
            this.ballGlow.x = this.ball.x;
            this.ballGlow.y = this.ball.y;
        }

        const ballSpeed = this.ball.body.velocity.length();
        this.updateBackgroundIntensity(ballSpeed);

        if (ballSpeed > 0) {
            this.spawnBallTrail(ballSpeed);
        }

        if (!this.isRoundActive) {
            return;
        }

        if (this.ball.x < 0) {
            this.scorePoint('right');
        } else if (this.ball.x > this.width) {
            this.scorePoint('left');
        }
    }
}