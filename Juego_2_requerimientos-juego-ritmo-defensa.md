# Requerimientos — Juego de Ritmo y Defensa

## Contexto

Este juego sigue el versículo Efesios 6:11-13 - Ponerse la armadura de Dios. Sigue la estructura de inicio y fin de juegos que lleva el proyecto.

## 1. Objetivo general

Crear un juego de ritmo en **Phaser** en el que el jugador debe presionar correctamente las teclas de dirección siguiendo el ritmo de una canción.

El jugador estará ubicado en la parte inferior de la pantalla y recibirá ataques provenientes del fondo de la escena.

La mecánica principal consiste en mantener una racha de inputs correctos para activar y conservar un escudo. Mientras el escudo esté activo, los objetos que impacten al jugador no le harán daño.

---

# 2. Mecánica principal

El ciclo principal del juego será:

1. La canción comienza.
2. Aparecen inputs sincronizados con el ritmo.
3. El jugador presiona las flechas correspondientes.
4. Cada input correcto aumenta una racha.
5. Al conseguir **4 inputs correctos consecutivos**, se activa el escudo.
6. El sprite del jugador cambia visualmente para indicar que está protegido.
7. Mientras el jugador mantenga correctamente el ritmo, conserva el escudo.
8. Diferentes objetos se acercan desde el fondo hacia el jugador.
9. Si un objeto alcanza al jugador:
   - Con escudo → no recibe daño.
   - Sin escudo → recibe daño.
10. Fallar inputs rompe la racha y deja al jugador vulnerable.

---

# 3. Controles

Se utilizarán exclusivamente las flechas del teclado:

- `ArrowLeft` → izquierda
- `ArrowRight` → derecha
- `ArrowUp` → arriba
- `ArrowDown` → abajo

La interfaz debe mostrar **4 líneas o lanes**, una correspondiente a cada dirección.

Ejemplo:

```text
←        ↑        ↓        →
│        │        │        │
│        │        │        │
│        │        │        │
▼        ▼        ▼        ▼
```

Las notas deben desplazarse hacia una zona específica de input o `Hit Zone`.

---

# Extra - Sprites

Usa la carpeta de /sprites/ghost-attack-effects

Para los ataques hay dos que pueden venir de diferente direcciones. Configura su movimiento.

1. Smoke Spell, este se usa para movimiento y su explosion en el jugador es Poisonous Smoke.
2. Smoke Blow, este se usa para movimiento y su explosión es Smoke Explosion

Para el personaje usa a Pablo en /sprites/new-pablo/

Para cuando el usuario empieza a ganar puntos haz que un libro salga del suelo frotando y brille (este hace referencia a la biblia)

Usa /sprites/shield-rythm/bible.png

Para el fondo usa la carpeta /sprites/shield-rythm/background

---

# 4. Sistema de sincronización musical

## 4.1 BPM

Cada canción debe tener un BPM configurable.

Ejemplo:

```js
bpm: 120;
```

La duración de un beat se calcula con:

```js
beatDuration = 60 / bpm;
```

Ejemplo con 120 BPM:

```text
60 / 120 = 0.5 segundos

Beat 0 → 0.000
Beat 1 → 0.500
Beat 2 → 1.000
Beat 3 → 1.500
Beat 4 → 2.000
```

---

## 4.2 El audio debe ser el reloj principal

La posición real de reproducción de la canción debe determinar el estado del juego.

Utilizar:

```js
music.seek;
```

o el mecanismo equivalente de Phaser para conocer el tiempo actual del audio.

### No utilizar como reloj principal:

- `setInterval`
- `setTimeout`
- timers independientes
- tweens que intenten mantener el ritmo por sí mismos

El juego siempre debe poder recalcular la posición de una nota según el tiempo real de la canción.

Esto evita que las notas se desincronicen si ocurre una caída de FPS.

---

# 5. Offset de la canción

El sistema debe soportar un `songOffset`.

El BPM define la distancia entre beats, pero el primer beat real de una canción no necesariamente comienza en el segundo `0`.

Ejemplo:

```js
bpm: 120,
songOffset: 1.35
```

Esto significa:

```text
Beat 0 → 1.350s
Beat 1 → 1.850s
Beat 2 → 2.350s
Beat 3 → 2.850s
```

La conversión debe hacerse con:

```js
expectedTime = songOffset + beat * beatDuration;
```

---

# 6. Beatmap

Los inputs no deben definirse principalmente mediante timestamps manuales.

Deben definirse según su posición musical.

Ejemplo:

```js
[
  { beat: 4, key: "LEFT" },
  { beat: 5, key: "UP" },
  { beat: 6, key: "DOWN" },
  { beat: 6.5, key: "RIGHT" },
  { beat: 7, key: "LEFT" },
];
```

Debe ser posible utilizar subdivisiones.

Por ejemplo:

```text
1      = negra / beat completo
0.5    = corchea
0.25   = semicorchea
```

Ejemplo:

```js
[
  { beat: 8, key: "LEFT" },
  { beat: 8.5, key: "RIGHT" },
  { beat: 9, key: "UP" },
  { beat: 9.25, key: "LEFT" },
  { beat: 9.5, key: "DOWN" },
  { beat: 9.75, key: "RIGHT" },
];
```

De esta manera el ritmo de los inputs se deriva del BPM de la canción.

---

# 7. Movimiento de las notas

Las notas deben desplazarse por sus respectivos lanes hacia el `Hit Zone`.

La posición visual NO debe depender únicamente de un tween.

Para cada nota se debe calcular:

```js
expectedTime = beatToTime(note.beat);

timeUntilHit = expectedTime - currentSongTime;
```

Su posición visual debe derivarse de `timeUntilHit`.

Por ejemplo:

```text
Faltan 2 segundos
        ↓
Nota aparece lejos

Falta 1 segundo
        ↓
Nota está a mitad

Faltan 0 segundos
        ↓
Nota llega exactamente al Hit Zone
```

Esto garantiza que visualmente las notas siempre continúen sincronizadas con el audio.

---

# 8. Evaluación de inputs

Cuando el jugador presione una flecha, se debe buscar la nota pendiente más cercana correspondiente a ese mismo lane.

Se calculará:

```js
error = Math.abs(currentSongTime - expectedTime);
```

Usar inicialmente las siguientes ventanas:

```text
PERFECT    <= 60 ms
GOOD       <= 120 ms
OKAY       <= 180 ms
MISS       > 180 ms
```

Los valores deben ser configurables.

---

# 9. Racha

El juego debe mantener una variable:

```js
streak;
```

Por ejemplo:

```text
Input correcto → streak + 1

Input correcto → streak + 1

Input correcto → streak + 1

Input correcto → streak + 1

4 STREAK → ESCUDO
```

Inicialmente:

```js
shieldRequiredStreak = 4;
```

Este número debe ser configurable.

---

# 10. Activación del escudo

Cuando:

```js
streak >= shieldRequiredStreak;
```

el jugador debe entrar en estado:

```js
protected = true;
```

Debe producirse feedback visual inmediatamente.

Para el prototipo:

- Aplicar un tint azul al sprite del jugador.

Ejemplo:

```js
player.setTint(0x0088ff);
```

Conceptualmente:

```text
0 correctos
Jugador normal

↓

1

↓

2

↓

3

↓

4

↓

ESCUDO ACTIVO
Jugador azul
```

---

# 11. Mantenimiento del escudo

Una vez activado, el jugador deberá continuar realizando correctamente los inputs para mantenerlo.

Mientras:

```js
protected === true;
```

los ataques no pueden reducir la vida.

Un `MISS` debe:

```text
Romper la racha

streak = 0

Desactivar el escudo

protected = false

Quitar el tint azul

Jugador vuelve a ser vulnerable
```

Inicialmente `GOOD`, `OKAY` y `PERFECT` serán considerados inputs exitosos.

Esto debe quedar configurable en caso de querer aumentar posteriormente la dificultad.

---

# 12. Ataques enemigos

Durante la canción aparecerán objetos que se dirigirán hacia el jugador.

Visualmente deben comenzar:

- pequeños;
- lejos;
- cerca del centro/fondo de la escena.

Mientras avanzan deben:

1. acercarse hacia el jugador;
2. aumentar progresivamente su escala;
3. moverse verticalmente hacia arriba y abajo;
4. dar la sensación de venir desde el fondo hacia la cámara/personaje.

Ejemplo conceptual:

```text
                 •
              pequeño
                 │
                 ↓

               ◉
          comienza a acercarse
              ↗   ↘
             movimiento

              ⬤

          objeto grande
                 ↓

              PLAYER
```

---

# 13. Movimiento de acercamiento

Cada ataque debe tener:

```js
spawnTime;
impactTime;
startPosition;
targetPosition;
startScale;
impactScale;
```

El progreso del ataque puede calcularse como:

```js
progress = (currentSongTime - spawnTime) / (impactTime - spawnTime);
```

Donde:

```text
0   = acaba de aparecer
0.5 = mitad del camino
1   = impacta al jugador
```

Su escala debe aumentar en función del progreso:

```js
scale = lerp(startScale, impactScale, progress);
```

---

# 14. Movimiento vertical de los ataques

Además de acercarse, los objetos deben subir y bajar mientras avanzan.

Puede utilizarse una función sinusoidal:

```js
verticalOffset = Math.sin(progress * frequency) * amplitude;
```

Esto debe producir un movimiento similar a:

```text
       ●
        \
         ●
        /
       ●
        \
         ●
```

La amplitud y frecuencia deben poder configurarse por tipo de ataque.

---

# 15. Momento del impacto

Cuando:

```js
progress >= 1;
```

el ataque alcanza al jugador.

Se debe comprobar inmediatamente:

```js
if (player.protected) {
  blockAttack();
} else {
  damagePlayer();
}
```

---

# 16. Impacto con escudo

Si el jugador está protegido:

- No pierde vida.
- El objeto desaparece o se destruye.
- Debe existir feedback visual de bloqueo.
- Opcionalmente reproducir un sonido.
- El escudo permanece activo mientras no se falle el ritmo.

Ejemplo:

```text
ATAQUE
   ↓

🔵 PLAYER

BLOCK!
```

---

# 17. Impacto sin escudo

Si el jugador está vulnerable:

```js
health -= attackDamage;
```

Debe existir feedback:

- animación de daño;
- flash/tint rojo;
- pequeño screen shake opcional;
- sonido de impacto;
- destrucción del objeto.

---

# 18. Vida del jugador

El jugador debe tener:

```js
maxHealth;
health;
```

Ejemplo inicial:

```js
maxHealth: 100;
```

Los ataques deberán contener:

```js
damage;
```

Ejemplo:

```js
damage: 20;
```

Cuando:

```js
health <= 0;
```

se activa el estado de derrota.

---

# 19. Relación entre ritmo y combate

El sistema debe seguir esta relación:

```text
                    CANCIÓN
                       │
                       ▼
                      BPM
                       │
                       ▼
                    BEATMAP
                       │
                       ▼
                 ← ↑ ↓ → INPUTS
                       │
                ┌──────┴──────┐
                │             │
             CORRECTO        MISS
                │             │
             STREAK +1       │
                │             │
                ▼             ▼
          STREAK >= 4    STREAK = 0
                │             │
                ▼             ▼
             ESCUDO      VULNERABLE
                │             │
                └──────┬──────┘
                       │
                       ▼
                  ATAQUE LLEGA
                       │
                ┌──────┴──────┐
                │             │
             ESCUDO          SIN ESCUDO
                │             │
                ▼             ▼
              BLOCK          DAMAGE
```

---

# 20. Arquitectura recomendada

Separar la lógica en sistemas independientes.

## RhythmConductor

Responsabilidades:

- BPM.
- duración del beat;
- songOffset;
- tiempo actual de la canción;
- beat actual;
- conversión beat → segundos;
- conversión segundos → beat.

Ejemplo:

```js
RhythmConductor;
```

---

## BeatmapManager

Responsabilidades:

- cargar el beatmap;
- almacenar las notas;
- determinar qué notas deben aparecer;
- identificar notas pendientes.

---

## RhythmNote

Cada nota debe almacenar:

```js
{
  (beat, lane, expectedTime, hit, missed);
}
```

---

## RhythmInputManager

Responsabilidades:

- escuchar:
  - izquierda;
  - derecha;
  - arriba;
  - abajo;
- buscar la nota correspondiente;
- calcular precisión;
- emitir:
  - PERFECT;
  - GOOD;
  - OKAY;
  - MISS.

---

## StreakSystem

Responsabilidades:

```js
streak;
requiredStreak;
```

Debe manejar:

- aumento de racha;
- reset;
- activación de escudo;
- pérdida del escudo.

---

## PlayerDefenseSystem

Estados:

```js
protected;
vulnerable;
```

Responsabilidades:

- activar escudo;
- desactivar escudo;
- controlar tint;
- aceptar/bloquear daño.

---

## AttackManager

Responsabilidades:

- crear ataques;
- controlar acercamiento;
- controlar movimiento vertical;
- aumentar escala;
- detectar momento de impacto;
- enviar daño al jugador.

---

# 21. Configuración de una canción

Cada nivel debe poder definirse aproximadamente así:

```js
{
  song: "battle-theme",

  bpm: 120,

  songOffset: 1.35,

  beatsPerMeasure: 4,

  rhythm: {
    perfectWindow: 60,
    goodWindow: 120,
    okayWindow: 180,
    missWindow: 180
  },

  shield: {
    requiredStreak: 4
  },

  beatmap: [
    { beat: 4, lane: "LEFT" },
    { beat: 5, lane: "UP" },
    { beat: 6, lane: "DOWN" },
    { beat: 6.5, lane: "RIGHT" }
  ]
}
```

---

# 22. Configuración de ataques

Separar los ataques del beatmap permite controlar el combate independientemente.

Ejemplo:

```js
attacks: [
  {
    impactBeat: 16,
    approachBeats: 8,
    damage: 20,
    verticalAmplitude: 60,
    verticalFrequency: 3,
  },

  {
    impactBeat: 28,
    approachBeats: 6,
    damage: 25,
    verticalAmplitude: 100,
    verticalFrequency: 4,
  },
];
```

El sistema puede calcular automáticamente cuándo debe aparecer:

```js
spawnBeat = impactBeat - approachBeats;
```

Esto permite que **también los ataques estén sincronizados musicalmente**.

Por ejemplo:

```text
Beat 8
Objeto aparece

↓

Beat 12
Está acercándose

↓

Beat 15
Ya está muy cerca

↓

Beat 16
IMPACTO
```

---

# 23. Requerimiento importante: ataques sincronizados con BPM

Idealmente tanto las notas como los ataques deben utilizar el mismo `RhythmConductor`.

No crear un reloj separado para los ataques.

Todo debe depender de:

```js
currentSongTime;
```

y del BPM.

Esto garantiza que:

```text
Música
Inputs
Notas
Ataques
Animaciones principales
```

permanezcan sincronizados aunque exista una caída de FPS.

---

# 24. Debug Mode

Agregar un modo de desarrollo que pueda activarse y muestre:

```text
BPM: 120

Song Time:
14.582s

Current Beat:
26.464

Current Streak:
3 / 4

Shield:
OFF

Next Note:
UP

Expected:
14.600

Input:
14.582

Error:
-18ms

Result:
PERFECT
```

También debe ser posible visualizar las líneas exactas de los beats.

Esto será especialmente útil para calibrar el `songOffset`.

---

# 25. Requerimientos del MVP

Para considerar funcional la primera versión debe ser posible:

- [ ] Reproducir una canción.
- [ ] Configurar su BPM.
- [ ] Configurar su offset.
- [ ] Crear notas mediante beats.
- [ ] Utilizar las cuatro flechas.
- [ ] Mostrar cuatro lanes.
- [ ] Sincronizar las notas con el audio.
- [ ] Detectar PERFECT, GOOD, OKAY y MISS.
- [ ] Mantener una racha.
- [ ] Activar el escudo después de 4 aciertos consecutivos.
- [ ] Pintar de azul al jugador cuando tenga escudo.
- [ ] Perder el escudo al romper la racha.
- [ ] Crear objetos enemigos desde el fondo.
- [ ] Hacer que los objetos aumenten de tamaño al acercarse.
- [ ] Hacer que los objetos suban y bajen durante su trayectoria.
- [ ] Hacer que los ataques impacten al jugador.
- [ ] Bloquear daño si existe escudo.
- [ ] Aplicar daño si el jugador está vulnerable.
- [ ] Sincronizar los ataques con el mismo reloj musical.
- [ ] Mostrar información de sincronización mediante un Debug Mode.

# 26. Configuración específica de la canción: “Ahí Viene Yeshua”

Para la canción **“Ahí Viene Yeshua (En Vivo)”**, utilizar inicialmente la siguiente configuración de ritmo:

```js
{
  bpm: 148,
  songOffset: 0.118,
  beatsPerMeasure: 4
}
```

## BPM

La canción utilizará como valor inicial:

```js
bpm: 148;
```

Esto significa que la duración aproximada de cada beat es:

```js
beatDuration = 60 / 148;
```

Resultado:

```text
1 beat = 0.405405 segundos
       = 405.4 ms
```

Las subdivisiones principales quedan aproximadamente así:

```text
Beat completo / negra = 405.4 ms
Medio beat / corchea  = 202.7 ms
Cuarto de beat        = 101.4 ms
```

---

## Offset inicial

Utilizar como offset inicial:

```js
songOffset: 0.118;
```

El `songOffset` representa el punto desde el cual comienza la rejilla rítmica principal de la canción.

Con esta configuración, los primeros beats quedan aproximadamente en:

```text
Beat 0  → 0.118 s
Beat 1  → 0.523 s
Beat 2  → 0.929 s
Beat 3  → 1.334 s
Beat 4  → 1.740 s
Beat 5  → 2.145 s
Beat 6  → 2.550 s
Beat 7  → 2.956 s
Beat 8  → 3.361 s
Beat 9  → 3.767 s
Beat 10 → 4.172 s
```

La conversión debe realizarse mediante:

```js
function beatToTime(beat) {
  const beatDuration = 60 / songConfig.bpm;

  return songConfig.songOffset + beat * beatDuration;
}
```

---

## Subdivisiones recomendadas

Debido al ritmo de la introducción y a la cantidad de golpes intermedios, el beatmap debe permitir utilizar principalmente subdivisiones de medio beat.

Ejemplo:

```js
[
  { beat: 8, lane: "LEFT" },
  { beat: 8.5, lane: "UP" },
  { beat: 9, lane: "RIGHT" },
  { beat: 9.5, lane: "DOWN" },
  { beat: 10, lane: "LEFT" },
];
```

No limitar el beatmap únicamente a números enteros.

Debe soportar como mínimo:

```text
1.00 → beat completo
0.50 → medio beat
0.25 → cuarto de beat
```

Esto permitirá crear patrones que sigan con mayor fidelidad el ritmo real de la canción.

---

## Configuración recomendada

La configuración inicial del nivel puede definirse como:

```js
export const songConfig = {
  key: "ahi-viene-yeshua",
  audioKey: "ahi-viene-yeshua-audio",

  bpm: 148,
  songOffset: 0.118,
  beatsPerMeasure: 4,

  rhythm: {
    perfectWindowMs: 60,
    goodWindowMs: 120,
    okayWindowMs: 180,
    missWindowMs: 180,
  },

  shield: {
    requiredStreak: 4,
  },
};
```

---

## Offset de calibración

Además del `songOffset`, agregar un segundo valor independiente para calibrar diferencias causadas por:

- latencia del teclado;
- navegador;
- monitor;
- dispositivo de audio;
- decodificación del MP3.

Ejemplo:

```js
calibrationOffset: 0;
```

El tiempo final de una nota debe calcularse como:

```js
function beatToTime(beat) {
  return (
    songConfig.songOffset +
    songConfig.calibrationOffset +
    beat * (60 / songConfig.bpm)
  );
}
```

Ejemplos de calibración:

```js
calibrationOffset: -0.02;
```

Significa adelantar la rejilla efectiva aproximadamente `20 ms`.

```js
calibrationOffset: 0.02;
```

Significa atrasarla aproximadamente `20 ms`.

El valor base del archivo utilizado para el desarrollo será:

```text
BPM: 148
Song Offset: 0.118 segundos
Compás inicial esperado: 4/4
```

Estos valores deben mantenerse configurables y no deben escribirse directamente dentro de la lógica general del `RhythmConductor`.

## Principio técnico principal

La regla más importante de la implementación debe ser:

> **La canción es el reloj maestro. El BPM define la rejilla musical y todos los elementos deben calcular su estado a partir de la posición real del audio.**

Ni las notas ni los ataques deben depender de timers independientes que puedan desincronizarse de la canción.
