import Phaser from 'phaser';

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOverScene');
    }

    init(data) {
        this.winner = data.winner || 'Player';
        this.finalScore = data.finalScore || '0 - 0';
        this.winnerColor = data.winnerColor || 0x34d399;
    }

    create() {
        const { width, height } = this.scale;

        const leftColor = 0xef4444;
        const rightColor = 0x3b82f6;

        // background
        this.add.rectangle(width / 2, height / 2, width, height, 0x08111f);

        this.add.circle(width / 2, height / 2, 170, 0x93c5fd, 0.05);
        this.add.circle(width * 0.2, height / 2, 130, leftColor, 0.03);
        this.add.circle(width * 0.8, height / 2, 130, rightColor, 0.03);

        for (let y = 20; y < height; y += 40) {
            this.add.rectangle(width / 2, y, 6, 22, 0xffffff, 0.12);
        }

        // decorative paddles
        const leftPaddle = this.add.graphics();
        leftPaddle.fillStyle(leftColor, 1);
        leftPaddle.fillRoundedRect(-9, -57.5, 18, 115, 8);
        leftPaddle.lineStyle(2, 0xffffff, 0.22);
        leftPaddle.strokeRoundedRect(-9, -57.5, 18, 115, 8);
        leftPaddle.x = 120;
        leftPaddle.y = height / 2;

        const rightPaddle = this.add.graphics();
        rightPaddle.fillStyle(rightColor, 1);
        rightPaddle.fillRoundedRect(-9, -57.5, 18, 115, 8);
        rightPaddle.lineStyle(2, 0xffffff, 0.22);
        rightPaddle.strokeRoundedRect(-9, -57.5, 18, 115, 8);
        rightPaddle.x = width - 120;
        rightPaddle.y = height / 2;

        // decorative ball
        const ballGlow = this.add.circle(width / 2, height / 2 + 10, 18, this.winnerColor, 0.14);
        const ball = this.add.circle(width / 2, height / 2 + 10, 12, 0xffffff, 1)
            .setStrokeStyle(2, 0xdbeafe, 0.8);

        this.tweens.add({
            targets: ballGlow,
            scaleX: 1.35,
            scaleY: 1.35,
            alpha: 0.04,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.tweens.add({
            targets: ball,
            scaleX: 1.10,
            scaleY: 1.10,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.tweens.add({
            targets: [leftPaddle, rightPaddle],
            scaleY: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // title
        this.add.text(width / 2, 50, 'GAME OVER', {
            fontSize: '50px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#020617',
            strokeThickness: 6
        }).setOrigin(0.5);

        const winnerText = this.add.text(width / 2, 105, `${this.winner.toUpperCase()} WINS`, {
            fontSize: '34px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        winnerText.setTint(this.winnerColor);

        const winRing = this.add.circle(width / 2, 130, 55, this.winnerColor, 0.10)
            .setDepth(winnerText.depth - 1);

        this.tweens.add({
            targets: winRing,
            scaleX: 1.35,
            scaleY: 1.35,
            alpha: 0,
            duration: 1100,
            repeat: -1,
            ease: 'Quad.easeOut',
            onRepeat: () => {
                winRing.setScale(1);
                winRing.setAlpha(0.10);
            }
        });

        this.tweens.add({
            targets: winnerText,
            alpha: 0.65,
            duration: 700,
            yoyo: true,
            repeat: -1
        });

        // score
        this.add.text(width / 2, 405, 'Final Score', {
            fontSize: '22px',
            color: '#e2e8f0',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, 438, this.finalScore, {
            fontSize: '28px',
            color: '#cbd5e1',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // restart prompt
        const restartText = this.add.text(width / 2, 555, 'PRESS SPACE TO PLAY AGAIN', {
            fontSize: '24px',
            color: '#facc15',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: restartText,
            alpha: 0.4,
            duration: 750,
            yoyo: true,
            repeat: -1
        });

        // subtle win particles
        for (let i = 0; i < 18; i++) {
            const particle = this.add.circle(
                Phaser.Math.Between(60, width - 60),
                Phaser.Math.Between(-40, height - 80),
                Phaser.Math.Between(2, 4),
                i % 2 === 0 ? this.winnerColor : 0xffffff,
                0.75
            );

            this.tweens.add({
                targets: particle,
                y: height + 20,
                x: particle.x + Phaser.Math.Between(-25, 25),
                alpha: 0.15,
                duration: Phaser.Math.Between(2200, 3600),
                repeat: -1,
                delay: Phaser.Math.Between(0, 1500),
                onRepeat: () => {
                    particle.x = Phaser.Math.Between(60, width - 60);
                    particle.y = -20;
                    particle.alpha = 0.75;
                }
            });
        }

        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.start('GameScene');
        });
    }
}