
import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import Phaser from 'phaser';

interface FoodResource {
  x: number;
  y: number;
  object: Phaser.GameObjects.Container;
}

interface CreatureAgent {
  object: Phaser.GameObjects.Container;
  mouth: Phaser.GameObjects.Ellipse;
  hunger: number;
  targetX: number;
  targetY: number;
  targetFood: FoodResource | null;
  wanderTimer: number;
  state: 'exploring' | 'searching' | 'eating';
  movementSpeed: number;
  eatingProgress: number;
  facingRight: boolean;
}

class LivingWorldScene extends Phaser.Scene {
  private simulationRunning = false;
  private simulationSpeed = 1;
  private sceneReady = false;
  private creatures: CreatureAgent[] = [];
  private foods: FoodResource[] = [];
  private worldWidth = 900;
  private worldHeight = 355;
  private foodRespawnTimer = 0;

  constructor() {
    super({ key: 'LivingWorldScene' });
  }

  create(): void {
    this.sceneReady = true;
    this.drawWorld();

    this.scale.on('resize', () => {
      this.worldWidth = this.scale.width;
      this.worldHeight = this.scale.height;
      this.children.removeAll(true);
      this.creatures = [];
      this.foods = [];
      this.foodRespawnTimer = 0;
      this.drawWorld();
    });
  }

  override update(_time: number, delta: number): void {
    if (!this.simulationRunning) {
      return;
    }

    const elapsed = Math.min(delta / 1000, 0.05) * this.simulationSpeed;

    this.foodRespawnTimer += elapsed;

    if (this.foodRespawnTimer >= 8 && this.foods.length < 12) {
      this.foodRespawnTimer = 0;
      this.createFood(
        Phaser.Math.Between(45, this.worldWidth * 0.68),
        Phaser.Math.Between(35, this.worldHeight - 35)
      );
    }

    this.creatures.forEach(creature => {
      this.updateCreature(creature, elapsed);
    });
  }

  setSimulationState(running: boolean, speed: number): void {
    this.simulationRunning = running;
    this.simulationSpeed = speed;
  }

  private drawWorld(): void {
    const width = this.worldWidth;
    const height = this.worldHeight;

    this.add.rectangle(width / 2, height / 2, width, height, 0x91bd79);

    const grassColors = [0x9bc783, 0x83b36f, 0xa6ce8c, 0x7fac6b];

    for (let i = 0; i < 150; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 2 + Math.random() * 3;
      const color = Phaser.Utils.Array.GetRandom(grassColors);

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

    this.createFood(width * 0.27, height * 0.25);
    this.createFood(width * 0.39, height * 0.47);
    this.createFood(width * 0.53, height * 0.68);
    this.createFood(width * 0.66, height * 0.30);
    this.createFood(width * 0.34, height * 0.76);
    this.createFood(width * 0.15, height * 0.55);
    this.createFood(width * 0.57, height * 0.82);
    this.createFood(width * 0.45, height * 0.38);

    this.createCreature(width * 0.31, height * 0.59, 0xe7e4d8, 0xb8b3a5);
    this.createCreature(width * 0.54, height * 0.38, 0xc58b55, 0x98633e);
    this.createCreature(width * 0.68, height * 0.57, 0xe5e0d2, 0xbab4a6);
    this.createCreature(width * 0.45, height * 0.27, 0xb9a17b, 0x8e7558);
    this.createCreature(width * 0.20, height * 0.48, 0xd2a36f, 0xa9794c);

    this.add.text(width - 18, height - 16, 'LIVORA ECOSYSTEM', {
      fontFamily: 'Arial',
      fontSize: '9px',
      color: '#ffffff',
      backgroundColor: '#31583e',
      padding: { x: 8, y: 5 }
    }).setOrigin(1, 1).setAlpha(0.85);
  }

  private updateCreature(creature: CreatureAgent, elapsed: number): void {
    creature.hunger = Math.min(100, creature.hunger + elapsed * 1.2);

    if (creature.targetFood && !this.foods.includes(creature.targetFood)) {
      creature.targetFood = null;
      creature.eatingProgress = 0;
      creature.mouth.setAlpha(0);
    }

    if (creature.hunger >= 35 && !creature.targetFood) {
      creature.targetFood = this.findNearestFood(creature);
    }

    if (creature.targetFood) {
      const food = creature.targetFood;

      const distance = Phaser.Math.Distance.Between(
        creature.object.x,
        creature.object.y,
        food.x,
        food.y
      );

      creature.facingRight = food.x >= creature.object.x;
      creature.object.setScale(creature.facingRight ? 1 : -1, 1);

      if (distance <= 22 || creature.state === 'eating') {
        creature.state = 'eating';
        this.animateEating(creature, food, elapsed);
        return;
      }

      creature.state = 'searching';
      creature.mouth.setAlpha(0);
      creature.eatingProgress = 0;
      creature.targetX = food.x;
      creature.targetY = food.y;

      this.moveCreature(creature, elapsed, 20);
      return;
    }

    creature.state = 'exploring';
    creature.mouth.setAlpha(0);
    creature.eatingProgress = 0;
    creature.wanderTimer -= elapsed;

    if (creature.wanderTimer <= 0) {
      creature.targetX = Phaser.Math.Between(35, this.worldWidth - 35);
      creature.targetY = Phaser.Math.Between(35, this.worldHeight - 35);
      creature.wanderTimer = Phaser.Math.FloatBetween(2, 5);
    }

    this.moveCreature(creature, elapsed, 3);
  }

  private animateEating(
    creature: CreatureAgent,
    food: FoodResource,
    elapsed: number
  ): void {
    creature.eatingProgress += elapsed / 1.4;

    const progress = Math.min(creature.eatingProgress, 1);

    creature.mouth.setAlpha(1);
    creature.mouth.setScale(
      1,
      0.7 + Math.abs(Math.sin(progress * 22)) * 1.3
    );

    const mouthX = creature.object.x + (creature.facingRight ? 20 : -20);
    const mouthY = creature.object.y - 5;

    const movementFactor = Math.min(1, elapsed * 8);

    food.x = Phaser.Math.Linear(food.x, mouthX, movementFactor);
    food.y = Phaser.Math.Linear(food.y, mouthY, movementFactor);

    food.object.setPosition(food.x, food.y);
    food.object.setScale(Math.max(0.05, 1 - progress));

    creature.hunger = Math.max(0, creature.hunger - elapsed * 35);

    if (progress >= 1) {
      food.object.destroy();
      this.foods = this.foods.filter(item => item !== food);

      creature.targetFood = null;
      creature.eatingProgress = 0;
      creature.state = 'exploring';
      creature.wanderTimer = 0;
      creature.mouth.setAlpha(0);
      creature.mouth.setScale(1, 1);
    }
  }

  private moveCreature(
    creature: CreatureAgent,
    elapsed: number,
    stoppingDistance: number
  ): void {
    const distance = Phaser.Math.Distance.Between(
      creature.object.x,
      creature.object.y,
      creature.targetX,
      creature.targetY
    );

    if (distance <= stoppingDistance) {
      return;
    }

    const angle = Phaser.Math.Angle.Between(
      creature.object.x,
      creature.object.y,
      creature.targetX,
      creature.targetY
    );

    const movement = Math.min(
      distance - stoppingDistance,
      creature.movementSpeed * elapsed
    );

    creature.facingRight = Math.cos(angle) >= 0;
    creature.object.setScale(creature.facingRight ? 1 : -1, 1);

    creature.object.x += Math.cos(angle) * movement;
    creature.object.y += Math.sin(angle) * movement;
    creature.object.setRotation(Math.sin(angle) * 0.04);
  }

  private findNearestFood(creature: CreatureAgent): FoodResource | null {
    let nearestFood: FoodResource | null = null;
    let nearestDistance = Infinity;

    this.foods.forEach(food => {
      const distance = Phaser.Math.Distance.Between(
        creature.object.x,
        creature.object.y,
        food.x,
        food.y
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestFood = food;
      }
    });

    return nearestFood;
  }

  private createCreature(
    x: number,
    y: number,
    bodyColor: number,
    earColor: number
  ): void {
    const shadow = this.add.ellipse(0, 12, 34, 11, 0x35583c, 0.22);
    const body = this.add.ellipse(0, 2, 25, 19, bodyColor);
    const head = this.add.circle(10, -8, 10, bodyColor);
    const leftEar = this.add.ellipse(5, -21, 5, 13, earColor);
    const rightEar = this.add.ellipse(15, -21, 5, 13, earColor);
    const eye = this.add.circle(13, -9, 1.7, 0x28342a);
    const nose = this.add.circle(19, -5, 2, 0x9b625a);
    const mouth = this.add.ellipse(20, -1, 6, 3, 0x593b32, 0);

    const creatureObject = this.add.container(x, y, [
      shadow,
      body,
      head,
      leftEar,
      rightEar,
      eye,
      nose,
      mouth
    ]);

    creatureObject.setDepth(10);
    mouth.setAlpha(0);

    const creature: CreatureAgent = {
      object: creatureObject,
      mouth,
      hunger: Phaser.Math.Between(20, 65),
      targetX: x,
      targetY: y,
      targetFood: null,
      wanderTimer: Phaser.Math.FloatBetween(0, 3),
      state: 'exploring',
      movementSpeed: Phaser.Math.Between(28, 42),
      eatingProgress: 0,
      facingRight: true
    };

    this.creatures.push(creature);
  }

  private createFood(x: number, y: number): void {
    const shadow = this.add.ellipse(0, 8, 19, 7, 0x365c37, 0.2);
    const fruit = this.add.circle(0, 0, 8, 0xd94f48);
    const leaf = this.add.ellipse(4, -9, 7, 4, 0x4c914b).setRotation(-0.5);
    const highlight = this.add.circle(-2, -2, 2, 0xffc1a0, 0.8);

    const foodObject = this.add.container(x, y, [
      shadow,
      fruit,
      leaf,
      highlight
    ]);

    foodObject.setDepth(6);

    this.foods.push({
      x,
      y,
      object: foodObject
    });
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
