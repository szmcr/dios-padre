# Juego 6 — Correr la buena carrera

## Basado en Hebreos 12:1–2

Crear un minijuego 2D en Phaser inspirado en Hebreos 12:1–2.

El concepto principal es representar la idea de:

**“Corramos con paciencia la carrera que tenemos por delante, puestos los ojos en Jesús.”**

El jugador controla a Pablo mientras corre una carrera llena de obstáculos. Debe llegar hasta la meta sin chocar demasiadas veces y la velocidad debe aumentar gradualmente conforme avanza.

Al final de la carrera Pablo cruza la línea de meta, se encuentra con Jesús y ambos ascienden juntos al cielo como cierre del minijuego.

---

# Concepto general

El juego debe sentirse como un runner vertical visto desde arriba.

La carrera debe desarrollarse de arriba hacia abajo, o simular ese movimiento desplazando el escenario hacia el jugador.

Pablo corre automáticamente hacia adelante y el jugador controla su posición para esquivar obstáculos.

La carrera debe ser finita y generada proceduralmente.

No diseñar manualmente todo el recorrido.

---

# Tecnología

Usar Phaser.

Utilizar preferiblemente:

- Phaser Scenes
- Phaser Arcade Physics
- Phaser Input
- Phaser Gamepad
- Phaser Tweens
- Phaser Time Events
- Phaser Groups
- Phaser Sprites
- Phaser Animations
- Object pooling cuando sea útil

Evitar implementar gameplay mediante HTML cuando pueda realizarse directamente dentro de Phaser.

---

# Assets y sprites existentes

Reutilizar prioritariamente los sprites y assets que ya existen dentro del proyecto.

Antes de crear placeholders o elementos nuevos, revisar todo el proyecto para identificar recursos reutilizables.

Revisar especialmente la carpeta:

`buena-batalla`

Usar los sprites y recursos de `buena-batalla` como fuente principal para este minijuego cuando correspondan.

También reutilizar sprites existentes de otras carpetas del proyecto si son apropiados para:

- Pablo
- Jesús
- caminos
- terreno
- obstáculos
- meta
- cielo
- nubes
- decoración
- efectos
- partículas
- elementos ambientales

No generar assets nuevos si ya existe un recurso adecuado.

No mover, renombrar ni duplicar assets existentes salvo que sea estrictamente necesario.

Antes de implementar:

1. Revisar los sprites existentes en todo el proyecto.
2. Revisar específicamente la carpeta `buena-batalla`.
3. Identificar el sprite principal de Pablo.
4. Identificar el sprite de Jesús.
5. Identificar assets para la carrera.
6. Identificar obstáculos disponibles.
7. Identificar posibles spritesheets y animaciones.
8. Reutilizar el sistema actual de carga de assets.

---

# Obstáculos

Usar los obstáculos existentes del proyecto.

Revisar específicamente la carpeta:

`obstacles`

Los obstáculos principales de la carrera deben utilizar assets disponibles en `obstacles`.

Si también existen obstáculos compatibles dentro de `buena-batalla`, pueden reutilizarse.

No generar nuevos obstáculos si ya existen assets apropiados.

---

# Cámara y perspectiva

El juego debe utilizar una perspectiva top-down o desde arriba.

La carrera debe desarrollarse verticalmente.

Conceptualmente:

```text
INICIO
   ↓
   ↓
   ↓
 CARRERA
   ↓
   ↓
   ↓
  META
```

El escenario debe desplazarse continuamente para generar sensación de movimiento.

Pablo debe mantenerse aproximadamente en la zona central o inferior de la pantalla mientras el mundo avanza.

No hacer que el jugador tenga que mantener una tecla presionada únicamente para correr.

---

# Movimiento automático

Pablo corre automáticamente hacia adelante.

El jugador controla principalmente su posición para evitar obstáculos.

## Teclado

- `←` mover a la izquierda.
- `→` mover a la derecha.
- `↑` avanzar ligeramente dentro de la zona jugable.
- `↓` retroceder ligeramente.

El movimiento horizontal debe ser la mecánica principal para esquivar.

El movimiento debe incluir:

- aceleración suave
- movimiento responsivo
- límites de pantalla
- límites del camino
- física consistente

No permitir teleportaciones o movimientos bruscos.

---

# Compatibilidad con control de PS5

El juego debe estar optimizado para control DualSense / PS5 mediante la Gamepad API de Phaser.

Todo el minijuego debe poder jugarse sin teclado ni mouse.

## Gameplay

Permitir:

- Stick izquierdo → movimiento.
- D-Pad → movimiento.

## Menús

Permitir:

- Stick izquierdo → navegación.
- D-Pad → navegación.
- `X / Cross` → confirmar.
- `Circle` → regresar cuando corresponda.
- `Options / Start` → pausa.

Crear una capa de abstracción de input.

Ejemplo:

```js
inputManager.isLeft();
inputManager.isRight();
inputManager.isUp();
inputManager.isDown();
inputManager.isConfirm();
inputManager.isBack();
inputManager.isPause();
```

Esta capa debe funcionar tanto con teclado como con gamepad.

No duplicar toda la lógica de gameplay para cada sistema de input.

---

# Navegación de menús

Todos los menús deben ser utilizables completamente con control de PS5.

Los botones deben tener estado de foco.

Ejemplo:

```text
> COMENZAR
  INSTRUCCIONES
```

Permitir cambiar selección con:

- flechas
- D-Pad
- stick izquierdo

El elemento seleccionado debe resaltarse visualmente.

Agregar debounce/cooldown para evitar que mantener el stick presionado cambie opciones demasiado rápido.

El mouse puede funcionar, pero no debe ser obligatorio.

---

# Inicio del juego

Mostrar:

# Correr la buena carrera

Texto:

**Corre la carrera, evita los obstáculos y mantén tus ojos en la meta.**

Referencia:

**Hebreos 12:1–2**

Mostrar controles:

### Teclado

`← ↑ ↓ →` Mover

### Control

`Stick / D-Pad` Mover

`X` Seleccionar

Mostrar botón:

**Comenzar**

La carrera no comienza hasta que el jugador confirme.

---

# Carrera procedural

La carrera debe generarse proceduralmente.

No construir manualmente un mapa completo.

Crear sistemas reutilizables como:

```js
generateTrackSegment();
spawnObstaclePattern();
spawnDecoration();
```

Cada segmento puede incluir:

- camino
- terreno
- obstáculos
- decoración

Utilizar sprites existentes del proyecto y de `buena-batalla` para construir visualmente estos segmentos.

Los segmentos deben destruirse o reciclarse después de salir de pantalla.

Evitar acumulación infinita de objetos.

---

# Longitud de la carrera

La carrera NO debe ser infinita.

Debe existir una distancia total configurable.

Ejemplo:

```js
raceDistance = 5000;
```

Progreso conceptual:

```text
0%
↓
25%
↓
50%
↓
75%
↓
100%
META
```

---

# Indicador de progreso

Mostrar una barra de progreso o porcentaje.

Ejemplo:

```text
META
██████████░░░░░░░
        63%
```

Debe actualizarse conforme Pablo avanza.

---

# Generación de obstáculos

Generar obstáculos proceduralmente.

Crear diferentes patrones.

## Obstáculo individual

```text
      X
   PABLO
```

## Dos obstáculos

```text
X         X

     P
```

## Pasillo

```text
X       X
X       X

    P
```

## Zigzag

```text
 X

       X

 X

       X
```

## Barrera con espacio

```text
X X X     X X
```

Siempre debe existir al menos una ruta posible.

---

# Regla crítica de generación

Nunca generar patrones imposibles.

Considerar:

- ancho del jugador
- ancho del camino
- velocidad actual
- tiempo de reacción
- tamaño del obstáculo
- distancia entre obstáculos

A mayor velocidad, aumentar la distancia mínima de reacción.

La dificultad debe ser desafiante pero justa.

---

# Dificultad progresiva

La velocidad debe aumentar gradualmente conforme Pablo se acerca a la meta.

Ejemplo:

```js
speed = Phaser.Math.Linear(
  START_SPEED,
  MAX_SPEED,
  raceProgress
);
```

## 0–25%

- velocidad tranquila
- pocos obstáculos
- patrones simples

## 25–50%

- velocidad media
- más obstáculos

## 50–75%

- velocidad rápida
- patrones más frecuentes

## 75–100%

- velocidad alta
- sensación intensa
- múltiples obstáculos
- nunca injusto

---

# Configuración central

Centralizar parámetros importantes.

Ejemplo:

```js
const RACE_CONFIG = {
  totalDistance: 5000,

  speed: {
    start: 180,
    max: 420
  },

  obstacleSpawn: {
    initialDistance: 500,
    minimumDistance: 250
  },

  player: {
    lives: 3,
    invulnerabilityDuration: 1000
  }
};
```

Los valores son ejemplos y deben poder ajustarse fácilmente.

---

# Colisiones

Cuando Pablo golpea un obstáculo:

1. Mostrar feedback inmediato.
2. Reducir temporalmente la velocidad.
3. Mostrar animación de impacto.
4. Dar un periodo breve de invulnerabilidad.
5. Continuar la carrera.

No terminar la partida por un único golpe.

Evitar múltiples golpes con el mismo obstáculo.

---

# Vidas y derrota

Pablo puede tener, por ejemplo:

`3 vidas`

Mostrar:

```text
❤ ❤ ❤
```

Cada choque resta una vida.

Si llega a 0 vidas, mostrar pantalla de derrota.

La cantidad de vidas debe ser configurable.

---

# Meta

Cuando el progreso esté cerca del 100%:

- dejar de generar obstáculos
- reducir progresivamente la intensidad
- preparar visualmente la llegada

Mostrar una línea de meta clara.

Utilizar un asset existente si hay uno apropiado.

Si existe dentro de `buena-batalla`, reutilizarlo.

Pablo debe cruzar la línea de meta.

Después:

1. bloquear input
2. detener generación procedural
3. detener obstáculos
4. iniciar escena final

---

# Jesús en la meta

Jesús debe estar esperando después de la meta.

Reutilizar el sprite de Jesús ya existente dentro del proyecto.

Revisar primero `buena-batalla` y el resto de assets antes de crear cualquier placeholder.

Jesús debe ser visible antes de que Pablo cruce la meta.

Esto debe transmitir visualmente:

**“puestos los ojos en Jesús”**

---

# Escena final

Después de cruzar la meta:

Pablo continúa automáticamente hacia Jesús.

El jugador ya no controla al personaje.

Secuencia:

```text
Pablo cruza la meta
        ↓
reduce velocidad
        ↓
se acerca a Jesús
        ↓
Pablo y Jesús quedan juntos
        ↓
comienza el ascenso
```

---

# Ascenso al cielo

Pablo y Jesús ascienden juntos.

Usar Phaser Tweens y sprites existentes del proyecto.

Reutilizar, si existen:

- nubes
- cielo
- efectos de luz
- partículas
- fondos

Priorizar assets existentes en `buena-batalla` y en el resto del proyecto.

La escena puede incluir:

- Tween vertical
- movimiento de cámara
- nubes
- cambio del fondo
- partículas sutiles
- fade
- transición de iluminación

No debe sentirse como simplemente mover dos sprites hacia arriba.

Crear una pequeña secuencia cinematográfica.

---

# Pantalla final

Mostrar:

# ¡Terminaste la carrera!

Texto:

**“Corramos con paciencia la carrera que tenemos por delante, puestos los ojos en Jesús.”**

**Hebreos 12:1–2**

Opciones:

- Jugar de nuevo.
- Continuar.

Ambas deben ser navegables con control de PS5.

---

# Feedback visual

Transmitir sensación de velocidad mediante:

- animación de Pablo corriendo
- movimiento del terreno
- partículas de polvo
- elementos laterales desplazándose
- pequeñas líneas de velocidad
- parallax

Usar sprites del proyecto siempre que sea posible.

No exagerar efectos que dificulten ver obstáculos.

---

# Sonido

Reutilizar sonidos existentes del proyecto si hay recursos apropiados.

Ejemplos:

- pasos/carrera
- impacto
- progreso
- meta
- victoria

No agregar nuevos archivos de audio si ya hay equivalentes.

---

# Performance

Optimizar el juego.

- Destruir objetos fuera de pantalla.
- Reutilizar objetos cuando sea apropiado.
- Evitar timers innecesarios.
- No agregar físicas a decoración innecesaria.
- Limpiar eventos al reiniciar la Scene.
- Evitar acumulación de obstáculos o segmentos.
- Evitar recrear texturas o sprites innecesariamente.

---

# Responsive

Mantener el juego funcional en distintos tamaños de pantalla.

Respetar la resolución base del proyecto si ya existe.

No permitir que Pablo:

- salga de pantalla
- salga de los límites de la pista

---

# Pausa

Permitir pausar con:

## Teclado

`ESC`

## Control

`Options / Start`

Mostrar:

# Pausa

- Continuar
- Reiniciar
- Salir

Todo el menú debe funcionar con control.

---

# Arquitectura

Separar responsabilidades.

Ejemplo conceptual:

```text
Game6Scene
RaceGenerator
ObstacleManager
PlayerController
InputManager
RaceProgress
Game6UI
EndSequence
```

No es obligatorio utilizar exactamente estas clases.

Evitar colocar toda la lógica dentro de una única Scene.

---

# Experiencia esperada

El juego comienza tranquilo.

Pablo corre.

Aparecen obstáculos.

Conforme avanza:

- aumenta la velocidad
- aumentan los obstáculos
- crece la tensión
- la meta se acerca

En el tramo final:

- la carrera se vuelve más rápida
- dejan de aparecer obstáculos cerca de la meta
- aparece Jesús

Pablo cruza la meta.

Se acerca a Jesús.

Ambos ascienden.

Termina el minijuego.

---

# Prioridad narrativa

El gameplay debe comunicar Hebreos 12:1–2.

Estructura conceptual:

```text
INICIO
│
├── Correr
│
├── Perseverar
│
├── Evitar obstáculos
│
├── No detenerse
│
├── Aumenta la dificultad
│
└── Mantener la meta
        │
        ▼
      JESÚS
        │
        ▼
      FINAL
```

Jesús debe representar visualmente el destino final de la carrera.

---

# Instrucciones para Codex antes de implementar

Antes de modificar código:

1. Inspeccionar la estructura completa del proyecto.
2. Revisar cómo están implementados los Juegos 1–5.
3. Respetar convenciones existentes.
4. Revisar todos los sprites disponibles en el proyecto.
5. Revisar específicamente la carpeta `buena-batalla`.
6. Reutilizar prioritariamente sprites de `buena-batalla` para este minijuego.
7. Localizar el sprite de Pablo.
8. Localizar el sprite de Jesús.
9. Revisar la carpeta `obstacles`.
10. Identificar sprites para camino, terreno, meta, cielo y decoración.
11. Identificar spritesheets y animaciones existentes.
12. Reutilizar helpers y sistemas existentes.
13. No crear placeholders si ya existe un sprite apropiado.
14. No modificar ni duplicar assets innecesariamente.
15. No romper los otros minijuegos.
16. Mantener balance y velocidad configurables.
17. Probar teclado y gamepad.
18. Probar navegación completa de menús con DualSense/PS5.
19. Verificar que el reinicio no duplique timers, listeners ni objetos.
20. Priorizar reutilización de assets sobre creación de recursos nuevos.

La carpeta `buena-batalla` debe considerarse una fuente principal de sprites para el Juego 6.

La carpeta `obstacles` debe utilizarse específicamente como fuente principal de obstáculos de la carrera.
