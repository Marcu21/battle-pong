import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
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

        const ballStartX = width / 2 - 80;

        const ballGlow = this.add.circle(ballStartX, height / 2 + 5, 18, 0x93c5fd, 0.12);
        const ball = this.add.circle(ballStartX, height / 2 + 5, 12, 0xffffff, 1)
            .setStrokeStyle(2, 0xdbeafe, 0.8);

        this.tweens.add({
            targets: [ball, ballGlow],
            x: width / 2 + 80,
            duration: 950,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });


        // title
        this.add.text(width / 2, 50, 'BATTLE PONG', {
            fontSize: '50px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#020617',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 105, '2 Player Pong with Superpowers', {
            fontSize: '20px',
            color: '#a5b4fc'
        }).setOrigin(0.5);

        // center hint
        this.add.text(width / 2, 405, 'First to 5 points wins', {
            fontSize: '22px',
            color: '#e2e8f0',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, 438, 'Collect power-ups for an advantage', {
            fontSize: '18px',
            color: '#cbd5e1'
        }).setOrigin(0.5);

        // controls placed lower, in one line
        const controlsY = 500;

        this.add.text(width / 2 - 120, controlsY, 'P1: W / S', {
            fontSize: '22px',
            color: '#ef4444',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2 + 120, controlsY, 'P2: ↑ / ↓', {
            fontSize: '22px',
            color: '#3b82f6',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // start prompt
        const startText = this.add.text(width / 2, 555, 'PRESS SPACE TO START', {
            fontSize: '24px',
            color: '#facc15',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: startText,
            alpha: 0.4,
            duration: 750,
            yoyo: true,
            repeat: -1
        });

        this.tweens.add({
            targets: [leftPaddle, rightPaddle],
            scaleY: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.start('GameScene');
        });
    }
}