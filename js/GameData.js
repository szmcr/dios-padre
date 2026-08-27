// Shared game state — singleton, no Phaser dependency
const GameData = {
  MINIGAMES: [
    { id: 'luz',   ref: 'Salmos 119:105', scene: 'PathLightScene',    completed: false },
    { id: 'roca',  ref: 'Mateo 7:24–26', scene: 'PedroBalanceScene', completed: false },
    { id: 'armadura', ref: 'Efesios 6:11–13', scene: 'RhythmDefenseScene', completed: false },
    { id: 'mini4', ref: 'Mateo 7:9',    scene: null,                 completed: false },
    { id: 'mini5', ref: 'Mateo 7:10',   scene: null,                 completed: false },
    { id: 'mini6', ref: 'Mateo 7:11',   scene: null,                 completed: false },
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
    this.shuffleQuestions();
  },
};

GameData.shuffleQuestions();

// Shared background helper — call from any scene after textures are loaded
function buildMountainBg(scene, W, H) {
  const sc = W / 576;
  scene.add.image(W / 2, H / 2, 'mt-sky').setDisplaySize(W, H);
  scene.add.image(W / 2, 0, 'mt-clouds').setOrigin(0.5, 0).setScale(sc).setAlpha(0.85);
  scene.add.image(W / 2, H, 'mt-peak').setOrigin(0.5, 1).setScale(sc);
  scene.add.image(W / 2, H, 'mt-hills').setOrigin(0.5, 1).setScale(sc);
  scene.add.image(W / 2, H, 'mt-grass').setOrigin(0.5, 1).setScale(sc);
}
