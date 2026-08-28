// Shared game state — singleton, no Phaser dependency
const GameData = {
  // Casual mode is intentionally isolated from campaign completion.
  playMode: 'story',
  returnScene: 'MenuScene',
  MINIGAMES: [
    { id: 'luz',   ref: 'Salmos 119:105', scene: 'PathLightScene',    completed: false },
    { id: 'roca',  ref: 'Mateo 7:24–26', scene: 'PedroBalanceScene', completed: false },
    { id: 'armadura', ref: 'Efesios 6:11–13', scene: 'RhythmDefenseScene', completed: false },
    { id: 'oveja', ref: 'Mateo 18:12–14', scene: 'SearchSheepScene', completed: false },
    { id: 'aves-flores', ref: 'Mateo 6:25–34', scene: 'BirdsFlowersScene', completed: false },
    { id: 'buena-carrera', ref: 'Hebreos 12:1–2', scene: 'GoodRaceScene', completed: false },
  ],

  QUESTIONS: [
    {
      text: '¿Qué promete Jesús a todo el que pide en Mateo 7:7–8?',
      options: [
        'A.  Recibirá',
        'B.  Será escuchado',
        'C.  Encontrará paz',
        'D.  Verá señales',
      ],
      correct: 0,
    },
    {
      text: '¿Con qué compara Jesús al Padre en Mateo 7:9–11?',
      options: [
        'A.  Con un rey justo',
        'B.  Con un maestro sabio',
        'C.  Con un padre que da buenas dádivas',
        'D.  Con un amigo fiel',
      ],
      correct: 2,
    },
    {
      text: '¿Cuál es el tercer mandato de Jesús en Mateo 7:7?',
      options: [
        'A.  Orad',
        'B.  Pedid',
        'C.  Buscad',
        'D.  Llamad',
      ],
      correct: 3,
    },
  ],

  questionOrder: [0, 1, 2],
  currentQIdx: 0,

  completedCount() { return this.MINIGAMES.filter(m => m.completed).length; },
  allComplete()    { return this.MINIGAMES.every(m => m.completed); },

  getCurrentQuestion() { return this.QUESTIONS[this.questionOrder[this.currentQIdx]]; },

  advanceQuestion() {
    this.currentQIdx++;
    if (this.currentQIdx >= 3) this.shuffleQuestions();
  },

  shuffleQuestions() {
    const arr = [0, 1, 2];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    this.questionOrder = arr;
    this.currentQIdx = 0;
  },

  reset() {
    this.MINIGAMES.forEach(m => m.completed = false);
    this.playMode = 'story';
    this.returnScene = 'MenuScene';
    this.shuffleQuestions();
  },
};

GameData.shuffleQuestions();

// ── Abandon confirmation modal ─────────────────────────────────────
// Call from any scene's update(). onConfirm fires when player presses ✕ or clicks CONFIRMAR.
function showAbandonConfirm(scene, message, onConfirm) {
  if (scene._abandonModal) return;
  const c = scene.add.container(0, 0).setDepth(70);
  c.add(scene.add.graphics().fillStyle(0x000000, 0.74).fillRect(0, 0, 800, 600));
  c.add(scene.add.graphics().fillStyle(0x080d20, 1).fillRoundedRect(180, 195, 440, 210, 14).lineStyle(2, 0x4a4080, 1).strokeRoundedRect(180, 195, 440, 210, 14));
  c.add(scene.add.text(400, 258, message, { fontFamily: 'Georgia, serif', fontSize: '17px', color: '#c8d0f0', align: 'center', lineSpacing: 5 }).setOrigin(0.5));
  c.add(scene.add.text(400, 296, '✕ confirmar · ○ cancelar', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#6070a0' }).setOrigin(0.5));
  c.add(scene.add.graphics().fillStyle(0x141428, 1).fillRoundedRect(210, 326, 155, 42, 8).lineStyle(1, 0x2a2a50, 1).strokeRoundedRect(210, 326, 155, 42, 8));
  c.add(scene.add.text(287, 347, 'CANCELAR', { fontFamily: 'Georgia, serif', fontSize: '13px', color: '#8888b0' }).setOrigin(0.5));
  c.add(scene.add.graphics().fillStyle(0x200808, 1).fillRoundedRect(435, 326, 155, 42, 8).lineStyle(1, 0x603030, 1).strokeRoundedRect(435, 326, 155, 42, 8));
  c.add(scene.add.text(512, 347, 'CONFIRMAR', { fontFamily: 'Georgia, serif', fontSize: '13px', color: '#c06060', fontStyle: 'bold' }).setOrigin(0.5));
  scene._abandonModal = c;
  const cancelZ = scene.add.zone(287, 347, 155, 42).setDepth(72).setInteractive({ useHandCursor: true });
  const confirmZ = scene.add.zone(512, 347, 155, 42).setDepth(72).setInteractive({ useHandCursor: true });
  cancelZ.on('pointerdown', () => closeAbandonConfirm(scene));
  confirmZ.on('pointerdown', () => { closeAbandonConfirm(scene); onConfirm(); });
  scene._abandonZones = [cancelZ, confirmZ];
}

function closeAbandonConfirm(scene) {
  if (scene._abandonModal) { scene._abandonModal.destroy(true); scene._abandonModal = null; }
  (scene._abandonZones || []).forEach(z => z.destroy());
  scene._abandonZones = null;
}

// Shared background helper — call from any scene after textures are loaded
function buildMountainBg(scene, W, H) {
  const sc = W / 576;
  scene.add.image(W / 2, H / 2, 'mt-sky').setDisplaySize(W, H);
  scene.add.image(W / 2, 0, 'mt-clouds').setOrigin(0.5, 0).setScale(sc).setAlpha(0.85);
  scene.add.image(W / 2, H, 'mt-peak').setOrigin(0.5, 1).setScale(sc);
  scene.add.image(W / 2, H, 'mt-hills').setOrigin(0.5, 1).setScale(sc);
  scene.add.image(W / 2, H, 'mt-grass').setOrigin(0.5, 1).setScale(sc);
}
