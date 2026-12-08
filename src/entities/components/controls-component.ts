import Phaser from 'phaser';
import { MovementComponent } from './movement-component';
import { BaseEntity } from '../base-entity';
import { Direction } from '../../core/enums/direction.enum';
import { Movement } from '../../core/interfaces/movement.interface';

export class ControlsComponent extends MovementComponent {
  private keyA: Phaser.Input.Keyboard.Key;
  private keyD: Phaser.Input.Keyboard.Key;
  private keyLeft: Phaser.Input.Keyboard.Key;
  private keyRight: Phaser.Input.Keyboard.Key;
  private keySpace: Phaser.Input.Keyboard.Key;
  private keyUp: Phaser.Input.Keyboard.Key;

  constructor(
    public scene: Phaser.Scene,
    public entity: BaseEntity,
    public config?: Movement
  ) {
    super(scene, entity, config);
    this.init();
  }

  // Movement controls setup
  init(): void {
    super.init();
    this.keyA = this.scene.input.keyboard.addKey('A');
    this.keyD = this.scene.input.keyboard.addKey('D');
    this.keyLeft = this.scene.input.keyboard.addKey('LEFT');
    this.keyRight = this.scene.input.keyboard.addKey('RIGHT');
    this.keySpace = this.scene.input.keyboard.addKey('Space');
    this.keyUp = this.scene.input.keyboard.addKey('UP');
  }

  // Update direction on key press
  update(...args: any[]): void {
    if (this.keyA.isDown || this.keyLeft.isDown) {
      this.direction = Direction.LEFT;
    } else if (this.keyD.isDown || this.keyRight.isDown) {
      this.direction = Direction.RIGHT;
    } else {
      this.direction = null;
    }
    if (this.keySpace.isDown || this.keyUp.isDown) {
      this.isInAir = true;
    }
    super.update(args);
  }
}
