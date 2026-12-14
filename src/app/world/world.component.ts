import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import Phaser from 'phaser';

class LivingWorldScene extends Phaser.Scene {
  private simulationRunning = false;
  private simulationSpeed = 1;
  private sceneReady = false;

  constructor() {
    super({ key: 'LivingWorldScene' });
  }

  create(): void {
    this.sceneReady = true;
    this.drawWorld();

    this.scale.on('resize', () => {
      this.children.removeAll(true);
      this.drawWorld(this.scale.width, this.scale.height);
    });

    this.applySimulationState();
  }

  setSimulationState(running: boolean, speed: number): void {
    this.simulationRunning = running;
    this.simulationSpeed = speed;

    if (this.sceneReady) {
      this.applySimulationState();
    }
  }

  private applySimulationState(): void {
    this.time.timeScale = this.simulationRunning ? this.simulationSpeed : 0;
  }

  private drawWorld(width = 900, height = 355): void {
    this.add.rectangle(width / 2, height / 2, width, height, 0x91bd79);

    const grassColors = [0x9bc783, 0x83b36f, 0xa6ce8c, 0x7fac6b];

    for (let i = 0; i < 150; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 2 + Math.random() * 3;
      const color = grassColors[Math.floor(Math.random() * grassColors.length)];

      this.add.circle(x, y, size, color, 0.55);
    }

    this.add.ellipse(width * 0.75, height * 0.72, width * 0.34, height * 0.43, 0x6eb6c0);
    this.add.ellipse(width * 0.75, height * 0.72, width * 0.31, height * 0.39, 0x8bcbd0);
    this.add.ellipse(width * 0.72, height * 0.65, width * 0.13, 5, 0xd3f0df, 0.65);
    this.add.ellipse(width * 0.80, height * 0.77, width * 0.09, 4, 0xd3f0df, 0.55);

    this.drawPath(width, height);

    this.addTree(width * 0.09, height * 0.20, 0.95);
    this.addTree(width * 0.17, height * 0.34, 0.75);
    this.addTree(width * 0.10, height * 0.75, 0.9);
    this.addTree(width * 0.24, height * 0.84, 0.7);
    this.addTree(width * 0.39, height * 0.16, 0.75);
    this.addTree(width * 0.49, height * 0.82, 0.85);
    this.addTree(width * 0.57, height * 0.18, 0.8);
    this.addTree(width * 0.91, height * 0.19, 0.9);
    this.addTree(width * 0.91, height * 0.43, 0.75);
    this.addTree(width * 0.91, height * 0.88, 0.9);

    this.addBush(width * 0.32, height * 0.42);
    this.addBush(width * 0.43, height * 0.61);
    this.addBush(width * 0.61, height * 0.48);
    this.addBush(width * 0.19, height * 0.61);

    this.addFood(width * 0.27, height * 0.25);
    this.addFood(width * 0.39, height * 0.47);
    this.addFood(width * 0.53, height * 0.68);
    this.addFood(width * 0.66, height * 0.30);
    this.addFood(width * 0.34, height * 0.76);

    this.addCreature(width * 0.31, height * 0.59, 0xe7e4d8, 0xb8b3a5);
    this.addCreature(width * 0.54, height * 0.38, 0xc58b55, 0x98633e);
    this.addCreature(width * 0.68, height * 0.57, 0xe5e0d2, 0xbab4a6);
    this.addCreature(width * 0.45, height * 0.27, 0xb9a17b, 0x8e7558);
    this.addCreature(width * 0.20, height * 0.48, 0xd2a36f, 0xa9794c);

    this.add.text(width - 18, height - 16, 'LIVORA ECOSYSTEM', {
      fontFamily: 'Arial',
      fontSize: '9px',
      color: '#ffffff',
      backgroundColor: '#31583e',
      padding: { x: 8, y: 5 }
    }).setOrigin(1, 1).setAlpha(0.85);
  }

  private drawPath(width: number, height: number): void {
    const path = this.add.graphics();

    path.lineStyle(18, 0xc5b887, 0.75);
    path.beginPath();
    path.moveTo(width * 0.25, height * 0.95);
    path.lineTo(width * 0.34, height * 0.72);
    path.lineTo(width * 0.48, height * 0.62);
    path.lineTo(width * 0.57, height * 0.45);
    path.lineTo(width * 0.70, height * 0.39);
    path.strokePath();

    path.lineStyle(5, 0xe0d2a8, 0.45);
    path.beginPath();
    path.moveTo(width * 0.25, height * 0.95);
    path.lineTo(width * 0.34, height * 0.72);
    path.lineTo(width * 0.48, height * 0.62);
    path.lineTo(width * 0.57, height * 0.45);
    path.lineTo(width * 0.70, height * 0.39);
    path.strokePath();
  }

  private addTree(x: number, y: number, scale: number): void {
    this.add.ellipse(x, y + 20 * scale, 38 * scale, 13 * scale, 0x365d3b, 0.25);
    this.add.rectangle(x, y + 8 * scale, 8 * scale, 28 * scale, 0x896044);
    this.add.circle(x - 10 * scale, y, 17 * scale, 0x477e4c);
    this.add.circle(x + 9 * scale, y - 5 * scale, 19 * scale, 0x3e7546);
    this.add.circle(x, y - 16 * scale, 17 * scale, 0x5b9253);
    this.add.circle(x - 7 * scale, y - 19 * scale, 5 * scale, 0x82ae69, 0.8);
  }

  private addBush(x: number, y: number): void {
    this.add.ellipse(x, y + 9, 38, 11, 0x426e43, 0.2);
    this.add.circle(x - 10, y, 12, 0x548c4d);
    this.add.circle(x + 2, y - 5, 14, 0x669c58);
    this.add.circle(x + 13, y + 1, 11, 0x4b8148);
  }

  private addFood(x: number, y: number): void {
    this.add.ellipse(x, y + 8, 19, 7, 0x365c37, 0.2);
    this.add.circle(x, y, 8, 0xd94f48);
    this.add.ellipse(x + 4, y - 9, 7, 4, 0x4c914b).setRotation(-0.5);
    this.add.circle(x - 2, y - 2, 2, 0xffc1a0, 0.8);
  }

  private addCreature(x: number, y: number, bodyColor: number, earColor: number): void {
    this.add.ellipse(x, y + 12, 34, 11, 0x35583c, 0.22);
    this.add.ellipse(x, y + 2, 25, 19, bodyColor);
    this.add.circle(x + 10, y - 8, 10, bodyColor);
    this.add.ellipse(x + 5, y - 21, 5, 13, earColor);
    this.add.ellipse(x + 15, y - 21, 5, 13, earColor);
    this.add.circle(x + 13, y - 9, 1.7, 0x28342a);
    this.add.circle(x + 19, y - 5, 2, 0x9b625a);
  }
}

@Component({
  selector: 'app-world',
  standalone: true,
  imports: [],
  templateUrl: './world.component.html',
  styleUrl: './world.component.scss'
})
export class WorldComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('gameContainer', { static: true })
  gameContainer!: ElementRef<HTMLDivElement>;

  @Input() isRunning = false;
  @Input() speed = 1;

  private game?: Phaser.Game;
  private worldScene?: LivingWorldScene;

  ngAfterViewInit(): void {
    this.worldScene = new LivingWorldScene();

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: this.gameContainer.nativeElement,
      backgroundColor: '#91bd79',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: 900,
        height: 355
      },
      scene: [this.worldScene],
      render: {
        antialias: true,
        roundPixels: true
      }
    });

    this.worldScene.setSimulationState(this.isRunning, this.speed);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.worldScene) {
      this.worldScene.setSimulationState(this.isRunning, this.speed);
    }
  }

  ngOnDestroy(): void {
    this.game?.destroy(true);
  }
}