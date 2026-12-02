import Phaser from 'phaser';
import eventService from '../events/event-service';
import { Events } from '../events/events';
import { Constants } from '../constants';
import { GameState } from '../state/game-state';

export default class UiScene extends Phaser.Scene {
  private scoreLabel: Phaser.GameObjects.BitmapText;
  private score: number;
  private poisonLabel: Phaser.GameObjects.BitmapText;
  private poisonTimer: Phaser.Time.TimerEvent;

  constructor() {
    super('ui-scene');
  }

  create() {
    this.addScore();
    this.addPoisonTimer();
    this.addEventListeners();
  }

  // Currently only supports updating poisoned timer
  update(): void {
    if (!this.poisonTimer) return;
    const seconds = Math.ceil(this.poisonTimer.getRemainingSeconds());
    this.poisonLabel.setText(`${seconds}`);
  }

  addScore(): void {
    this.scoreLabel = this.add
      .bitmapText(20, 20, Constants.FONT, `Score: ${GameState.score}`, 15)
      .setTintFill(0x000000)
      .setOrigin(0);
    this.score = 0;
  }

  addPoisonTimer(): void {
    this.poisonLabel = this.add
      .bitmapText(Constants.GAME_WIDTH - 20, 20, Constants.FONT, '', 15)
      .setTintFill(Constants.POSION_TINT)
      .setOrigin(1, 0)
      .setVisible(false);
    // Dark outline so the green text stays readable on light backgrounds (WebGL only)
    this.poisonLabel.postFX?.addGlow(0x000000, 4, 0, false, 0.1, 4);
    this.poisonTimer = null;
  }

  onIncrementScore(): void {
    GameState.incrementScore();
    this.scoreLabel.setText(`Score: ${GameState.score}`);
  }

  onPoisonStarted(timer: Phaser.Time.TimerEvent): void {
    this.poisonTimer = timer;
    this.poisonLabel.setVisible(true);
    this.update();
  }

  onPoisonCleared(): void {
    this.poisonTimer = null;
    this.poisonLabel.setVisible(false);
  }

  addEventListeners(): void {
    eventService.on(Events.INCREMENT_SCORE, this.onIncrementScore, this);
    eventService.on(Events.POISON_STARTED, this.onPoisonStarted, this);
    eventService.on(Events.POISON_CLEARED, this.onPoisonCleared, this);
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.removeEventListeners,
      this
    );
  }

  removeEventListeners(): void {
    eventService.off(Events.INCREMENT_SCORE, this.onIncrementScore, this);
    eventService.off(Events.POISON_STARTED, this.onPoisonStarted, this);
    eventService.off(Events.POISON_CLEARED, this.onPoisonCleared, this);
  }
}
