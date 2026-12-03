import Phaser from 'phaser';
import GUI from 'lil-gui';
import eventService from '../events/event-service';
import { Events } from '../events/events';
import { devStorage } from './dev-storage';

/**
 * Dev-only debug panel. Loaded from main.ts only when import.meta.env.DEV is true.
 * Add new buttons with: addAction(folder, 'Label', () => { ... });
 */
export function initCheatsGui(game: Phaser.Game): GUI {
  const gui = new GUI({ title: 'Cheats' });
  gui.domElement.style.left = '0';
  gui.domElement.style.right = 'auto';

  // Phaser calls preventDefault on canvas mousedown, so clicking the game never
  // takes focus away from a lil-gui element. A focused button/checkbox then reacts
  // to Space/Enter instead of the game. Release focus after use and on canvas click.
  const releaseGuiFocus = () => {
    const active = document.activeElement as HTMLElement;
    if (active && gui.domElement.contains(active)) active.blur();
  };
  gui.onChange(releaseGuiFocus);
  const listenOnCanvas = () =>
    game.canvas.addEventListener('pointerdown', releaseGuiFocus);
  if (game.canvas) listenOnCanvas();
  else game.events.once(Phaser.Core.Events.READY, listenOnCanvas);

  const addAction = (folder: GUI, label: string, fn: () => void) =>
    folder.add({ [label]: fn }, label);

  // --- Player ---
  const playerFolder = gui.addFolder('Player');
  addAction(playerFolder, 'Save as Start Position', () =>
    eventService.emit(Events.DEBUG_PLAYER_START_SAVE),
  );
  addAction(playerFolder, 'Reset Start Position', () => {
    devStorage.remove('playerStart');
    console.log('[debug] Start position reset');
  });
  addAction(playerFolder, 'Upgrade', () => {
    eventService.emit(Events.COLLECTED_MUSHROOM);
  });

  return gui;
}
