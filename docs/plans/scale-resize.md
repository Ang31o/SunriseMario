# Prelazak na `Phaser.Scale.RESIZE`

## Kontekst
Sada igra radi u `Scale.FIT` sa fiksnih 960×480. Canvas se skalira, pa oko njega ostaju crne trake. Pozadina se podešava preko `window.innerWidth/innerHeight`, a to nisu jedinice igre, pa slika ne pogađa tačno kameru.

Sa `RESIZE` canvas uvek ima veličinu prozora i ništa se ne skalira automatski. Tri stvari zato moramo da uradimo sami:
1. **Zoom kamere:** sve mape su visoke 30×16 = 480px, pa zoom računamo kao `visinaProzora / 480`. Nivo tako uvek popunjava visinu. Na širim ekranima se horizontalno vidi više nivoa, što je prirodno za platformer.
2. **UI koji koristi `GAME_WIDTH/2`:** meni, dugmad, modal i popup moraju i dalje da budu na sredini.
3. **Pozadina:** kad kamera ima zoom, sprite sa `scrollFactor(0)` se i dalje zumira oko centra kamere. Zato pozadina ne može da bude u game-sceni. Najčistije je da bude u posebnoj sceni bez zoom-a.

## Izmene

### 1. `src/main.ts`
- `scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }`. Obrisati `autoCenter`, a `width`/`height` iz root config-a prebaciti u `scale`.
- Dodati `BackgroundScene` na **početak** niza `scene`, jer prva scena u nizu se crta najniže.
- Proveriti CSS: `#app`/`body` treba da imaju `margin: 0` i `overflow: hidden`, da se ne pojave scrollbar-ovi.

### 2. Nov helper za zoom: `src/core/utils/fit-camera.ts`
```ts
export function fitCamera(scene: Phaser.Scene, onFit?: () => void) {
  const apply = (size = scene.scale.gameSize) => {
    scene.cameras.main.setZoom(size.height / Constants.GAME_HEIGHT);
    onFit?.();
  };
  apply();
  scene.scale.on(Phaser.Scale.Events.RESIZE, apply);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.scale.off(Phaser.Scale.Events.RESIZE, apply));
}
```

### 3. Nova scena: `src/scenes/background-scene.ts`
- Ključ scene: `'background-scene'`, sa `active: true`.
- Sprite `'bg'` sa `setOrigin(0)` i `setDisplaySize(gameSize.width, gameSize.height)`.
- Kamera nema zoom, pa su piksel prozora i piksel igre isti.
- Na `scale.on('resize')` ponovo se poziva `setDisplaySize`.
- Teksturu `'bg'` sada učitava main-scene. Treba je premestiti u `preload` ove scene, jer ona startuje prva.
- Pozadina se tako vidi i iza menija, gde su providni delovi intro mape. Ako je treba sakriti u meniju, uključivaćemo je i gasiti zajedno sa game-scene.

### 4. `src/map/game-map.ts`
- Obrisati `background`, `addBackground()` i `onResize`, kao i `window.addEventListener/removeEventListener('resize')`.
- Obrisati `window.m = this` (debug).

### 5. `src/scenes/game-scene.ts`
- U `create()` pozvati `fitCamera(this)`. Postojeći `setBounds` + `startFollow` u `cameraFollowTarget` radi i sa zoom-om.
- Ako je prozor širi od mape (`innerWidth/zoom > widthInPixels`), Phaser centrira kameru na bounds. To je u redu.

### 6. `src/scenes/main-scene.ts`
- `fitCamera(this, () => this.cameras.main.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2))`.
- Svaka pozicija zasnovana na `GAME_WIDTH/2` ostaje ista, jer je kamera centrirana na sredinu prostora 960×480. To važi za naslov, dugmad, `ScoreModal`, `PopupMessage` i konfete. Kod UI komponenti se ne menja.
- Na širokom ekranu sa strana intro mape (960 široka) se vidi pozadina.

### 7. `src/scenes/ui-scene.ts`
- `fitCamera(this, () => this.cameras.main.setOrigin(0, 0))`. Sa origin-om u gornjem levom uglu, `Score` na (20,20) ostaje u gornjem levom uglu i skalira se zajedno sa igrom.

## Rizici
- **Ivice tile-ova:** sa necelim zoom-om (npr. 2.25) mogu da se pojave tanke linije između tile-ova. Tileset već ima `margin: 1` i `spacing: 1`, pa bi trebalo da bude u redu. Ako se ipak pojave, zoom zaokružujemo na `Math.floor` ili uključujemo `roundPixels: true`.
- **Rex `InputText` u `ScoreModal`:** to je DOM element. Treba proveriti da li prati zoom kamere i da li je dobro pozicioniran.
- **Vrlo uzak prozor (portrait):** vidi se manji deo nivoa nego sada. Opciono može da se doda minimalna širina vidljivog dela.

## Provera
1. `npm run dev`, pa otvoriti igru u browseru.
2. Menjati veličinu prozora (npr. 1920×1080, 1280×720, 800×800). Treba da nema crnih traka, da pozadina pokriva ceo prozor, da je meni centriran, a skor u gornjem levom uglu.
3. Pokrenuti igru, pa proveriti da kamera prati Mario-a, da se ne vide linije između tile-ova i da se pozadina prilagođava kad se prozor menja tokom igre.
4. Otvoriti „Save score": modal i input polje treba da budu centrirani, a popup treba da se pojavljuje na vrhu.
5. Uraditi restart, game over i sledeću mapu, pa proveriti da nema dupliranih resize listener-a i grešaka u konzoli.
