# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"La Estación del Padre" is a biblical escape-room station based on Mateo 7:7–11. Players complete 6 minigame challenges, then answer a final verification quiz to reveal the identity **PADRE** and fragment number **4**. Full requirements spec in `Instructions.txt`.

## Running the Game

Requires a local HTTP server (Chrome blocks `file://` asset loading):
```
python -m http.server 8080
```
Then open `http://127.0.0.1:8080`.

## Game Flow

1. **StartScene** — Title "LA ESTACIÓN DEL PADRE", ref "Mateo 7:7–11", button "ENTRAR".
2. **MenuScene** — Hub with 6 minigame cards (3×2 grid), progress dots, locked "VERIFICACIÓN FINAL" button.
3. **Minigame** (e.g. PedroBalanceScene) — launched via `scene.launch()` + `scene.pause()`. On complete, marks `GameData.MINIGAMES[i].completed = true`, shows "DESAFÍO COMPLETADO", returns with `scene.stop()` + `scene.resume('MenuScene')`.
4. **VerificationScene** — Unlocks when all 6 complete. Shows intro screen → "INICIAR VERIFICACIÓN" → 3 rotating questions.
5. **ResultScene** — Animated reveal: PADRE → 4 → "Guarda este número."

## Architecture

### File Structure
```
index.html
js/
  GameData.js          — singleton state + buildMountainBg() helper
  main.js              — Phaser config, scene list
  scenes/
    StartScene.js      — intro screen, preloads mt-* textures
    MenuScene.js       — hub, 6 cards, progress, verify button
    PedroBalanceScene.js — only implemented minigame (balance mechanic)
    VerificationScene.js — intro phase + Q&A phase
    ResultScene.js     — final reveal
sprites/
  craftpix-net-773023-free-mountain-backgrounds-pixel-art/
    m1/  (1.png–5.png, 576×324) — main background used in all scenes
    m8/  — used in PedroBalanceScene
  pedro_minigame/
    pedro/PNG/PNG%20Sequences/Idle/  — 30 frames (0_Blacksmith_Idle_000–029.png)
    base-stability.png  — stone base
    base-pad.png        — rotating log
```

### GameData.js (singleton)
- `MINIGAMES[6]` — `{ id, ref, scene, completed }`. Only `pedro` has a scene; others are placeholders.
- `QUESTIONS[3]` — based on Mateo 7:7–11, rotate on wrong answer, reshuffle after all 3 used.
- `completedCount()`, `allComplete()`, `getCurrentQuestion()`, `advanceQuestion()`, `shuffleQuestions()`, `reset()`.
- `buildMountainBg(scene, W, H)` — global helper, draws m1 layers without dark tint. Call from any scene (textures cached after StartScene.preload()).

### Background Pattern
All scenes use the m1 pixel-art mountain layers:
```javascript
buildMountainBg(this, W, H);  // call in create()
// Then add dark overlay for readability:
const ov = this.add.graphics();
ov.fillStyle(0x000000, 0.55);  // ~0.55 in most scenes, 0.45 in VerificationScene
ov.fillRect(0, 0, W, H);
```
Textures (`mt-sky`, `mt-clouds`, `mt-peak`, `mt-hills`, `mt-grass`) are loaded once in `StartScene.preload()`.

### Scene Launch Pattern (minigames)
```javascript
// MenuScene → launch minigame:
this.scene.launch('PedroBalanceScene');
this.scene.pause();

// Minigame → return to menu:
this.scene.stop();
this.scene.resume('MenuScene');

// MenuScene listens:
this.events.on('resume', () => this._refreshCards());
```

### PedroBalanceScene
- 30-frame idle animation loaded individually (`pb-pedro-000` … `pb-pedro-029`). Guard with `if (!this.anims.exists('pb-idle'))`.
- Physics: **unstable equilibrium** — tipping force `this._vel += this._balance * 2.4 * dt * diff` makes balance drift without input. Doing nothing = fall.
- Fall threshold: `Math.abs(this._balance) >= 0.78`.
- On win: `GameData.MINIGAMES[0].completed = true`.

### VerificationScene (two phases)
- **Phase 1 (intro)**: `_buildIntro()` creates text + "INICIAR VERIFICACIÓN" button. Elements stored in `this._introItems[]`.
- **Phase 2 (questions)**: `_startQuestions()` calls `_introItems.forEach(o => o.destroy())`, then `_buildQuestionsUI()`.
- Wrong answer → "EVIDENCIA INCORRECTA", cycles to next question. Never reveals correct answer.
- Correct → sequence: "EVIDENCIA ACEPTADA" → "Identificando…" → "Verificando…" → "Fragmento encontrado…" → ResultScene.

## Known Patterns & Gotchas

- **Build order matters**: `_buildProgress()` must NOT call `_refreshProgress()` internally — call `_refreshProgress()` once at the end of `create()` after `_buildVerifyBtn()` sets up `this._verifyGfx`. Otherwise crashes with undefined error → black screen.
- **URL encoding**: `PNG%20Sequences` (not `PNG Sequences`) in asset paths.
- **Animation key guard**: always check `if (!this.anims.exists('key'))` before creating animations to prevent duplicate-key errors on scene restart.
- **`_pivotY` storage**: store pivot Y in `this._pivotY` during `_buildPlatform()` and use in `_resetRound()`.

## Reset Behavior
Both MenuScene and ResultScene show a confirmation dialog before resetting. Reset calls `GameData.reset()` which sets all `MINIGAMES[i].completed = false` and reshuffles questions, then fades to StartScene.
