# Juego 5 — Aves y Flores

## Basado en Mateo 6:25–34

Quiero crear un minijuego 2D point-and-click en Phaser.

El juego está inspirado en Mateo 6:25–34, específicamente en las aves del cielo y los lirios del campo.

La mecánica principal consiste en alimentar aves y colorear flores antes de que se termine el tiempo.

---

# Objetivo del juego

El jugador tendrá un tiempo limitado para completar dos objetivos:

- Alimentar al menos 30 aves.
- Pintar al menos 35 flores.

Tiempo de partida:

- 45 segundos.

Para ganar, el jugador debe completar AMBOS objetivos antes de que termine el tiempo.

Ejemplos:

- 31 aves + 37 flores → Victoria.
- 50 aves + 20 flores → Derrota.
- 20 aves + 50 flores → Derrota.

El jugador puede continuar interactuando hasta que termine el tiempo incluso si ya alcanzó los mínimos, con el objetivo de obtener una puntuación mayor.

---

# Tecnología

Usar Phaser.

El juego debe ser principalmente point-and-click.

No existe un personaje controlado directamente.

El jugador interactúa utilizando el mouse haciendo clic sobre:

- aves;
- flores.

También debe funcionar con touch/pointer utilizando el sistema de input de Phaser.

Utilizar preferiblemente:

- Phaser Scenes;
- Phaser Sprites;
- Phaser Tweens;
- Phaser Input;
- Phaser Time Events;
- Phaser Animations cuando sea necesario.

Evitar implementar elementos del gameplay directamente con HTML cuando puedan hacerse dentro de Phaser.

---

# Assets existentes

Reutilizar los assets existentes del proyecto siempre que sea posible.

No crear assets nuevos ni placeholders innecesarios si ya existe un recurso apropiado.

Para este juego, revisar específicamente las carpetas de assets:

- `birds-and-flowers` para las aves;
- `birds-and-flowers` para las flores.

Usar los recursos disponibles dentro de esas carpetas antes de crear cualquier alternativa.

Si existen múltiples sprites de aves o flores:

- utilizar variedad visual;
- seleccionar assets aleatoriamente cuando tenga sentido;
- evitar que todos los objetos se vean idénticos.

Antes de implementar el gameplay:

1. Revisar la carpeta `birds-and-flowers`.
2. Identificar cuáles assets corresponden a aves.
3. Identificar cuáles assets corresponden a flores.
4. Identificar si existen variantes coloreadas y no coloreadas.
5. Identificar si existen spritesheets o animaciones.
6. Reutilizar el sistema actual de carga de assets del proyecto.

No mover, renombrar ni duplicar assets existentes salvo que sea estrictamente necesario.

---

# Mecánica 1 — Alimentar aves

Durante toda la partida deben aparecer aves volando por la pantalla.

Las aves pueden aparecer desde:

- izquierda → derecha;
- derecha → izquierda.

Cada ave debe:

1. Aparecer fuera o cerca del borde de la pantalla.
2. Volar horizontalmente.
3. Tener una pequeña variación vertical para que no todas sigan exactamente la misma trayectoria.
4. Desaparecer al salir de la pantalla.

Las aves deben ser clickeables.

Cuando el jugador hace clic sobre un ave:

1. Se considera que fue alimentada.
2. Incrementar el contador de aves en +1.
3. Mostrar feedback visual inmediatamente.
4. El ave puede hacer una pequeña animación.
5. Después debe desaparecer o continuar volando brevemente antes de desaparecer.
6. No puede contabilizarse dos veces.

Ejemplos de feedback:

- pequeño cambio de escala;
- bounce;
- partículas;
- texto flotante `+1`;
- pequeña animación de satisfacción.

No es necesario representar físicamente la comida salvo que exista un asset apropiado dentro del proyecto.

---

# Dificultad progresiva de las aves

Al inicio deben aparecer pocas aves.

Conforme avanza la partida debe aumentar gradualmente la cantidad y/o frecuencia de aves.

La intención es que los últimos segundos sean significativamente más intensos que los primeros.

No hardcodear toda la lógica de dificultad dentro de diferentes funciones.

Crear una configuración reutilizable, por ejemplo:

```js
const GAME_CONFIG = {
  duration: 45,
  birdTarget: 30,
  flowerTarget: 35,

  birdSpawn: {
    initialInterval: 1200,
    minimumInterval: 250,
    acceleration: 0.95
  }
};
```

Estos valores son ejemplos.

La frecuencia exacta debe poder ajustarse fácilmente después mediante playtesting.

Todos los parámetros importantes del balance deben estar centralizados.

---

# Mecánica 2 — Flores

Durante el juego deben aparecer flores desde la parte inferior del escenario.

Conceptualmente las flores están creciendo desde la tierra.

Cada flor debe seguir este ciclo:

## 1. Nacer

La flor comienza escondida debajo del terreno o a escala pequeña.

## 2. Crecer

Utilizar un Tween para hacer que salga progresivamente de la tierra.

Se puede implementar, por ejemplo, mediante:

- cambio en `y`;
- cambio en `scaleY`;
- máscara;
- animación apropiada si el asset lo permite.

La animación debe dar claramente la sensación de que la flor está creciendo.

## 3. Esperar

Cuando está completamente visible, el jugador tiene unos segundos para hacer clic sobre ella.

## 4A. Si el jugador hace clic

La flor se pinta.

Incrementar:

```js
flowersPainted += 1;
```

Mostrar feedback visual inmediato.

La flor debe pasar de un estado sin pintar a uno coloreado.

Si dentro de `birds-and-flowers` existen assets separados para:

- flor sin color;
- flor coloreada;

usar esos assets.

Si solamente existe un asset, implementar temporalmente un efecto visual que permita distinguir claramente el estado pintado.

No contabilizar una misma flor más de una vez.

Después de ser pintada puede permanecer brevemente y luego desaparecer.

## 4B. Si el jugador NO hace clic

Después de unos segundos la flor debe volver a esconderse debajo de la tierra utilizando una animación inversa.

Luego debe destruirse o reciclarse.

Una flor que desaparece sin ser pintada:

- no suma puntos;
- no resta puntos.

---

# Spawn de flores

Las flores deben aparecer constantemente durante la partida.

Deben aparecer en diferentes posiciones horizontales.

Evitar:

- que aparezcan fuera de pantalla;
- que se superpongan excesivamente;
- que siempre aparezcan exactamente en la misma posición.

Conforme avance la partida también puede aumentar ligeramente la cantidad de flores presentes.

El intervalo debe ser configurable.

Ejemplo:

```js
flowerSpawn: {
  initialInterval: 1300,
  minimumInterval: 500
}
```

Los valores definitivos se ajustarán después.

---

# Distribución del escenario

Crear un escenario natural sencillo y visualmente alegre.

Debe incluir, utilizando los assets existentes cuando sea posible:

- cielo;
- suelo o pasto;
- zona donde crecen las flores;
- elementos decorativos naturales.

Las aves deben utilizar principalmente la zona superior y media de la pantalla.

Las flores deben aparecer en la parte inferior.

Debe existir suficiente separación visual para que el jugador pueda identificar rápidamente qué elemento debe clicar.

El gameplay debe tener prioridad sobre la decoración.

No introducir elementos visuales que dificulten distinguir aves y flores.

---

# HUD

Mostrar permanentemente durante la partida:

## Tiempo

Ejemplo:

`Tiempo: 32`

El tiempo debe mostrarse claramente.

Cuando queden pocos segundos puede aumentar visualmente la urgencia.

Por ejemplo:

- hacer que el contador pulse;
- aumentar ligeramente su tamaño;
- utilizar una animación corta.

## Aves

Mostrar:

`Aves: 14 / 30`

## Flores

Mostrar:

`Flores: 21 / 35`

Cuando se complete uno de los objetivos, reflejarlo visualmente.

Ejemplo:

`✓ Aves: 30 / 30`

El contador puede seguir aumentando:

`✓ Aves: 38 / 30`

---

# Inicio de la partida

Antes de iniciar el timer mostrar:

## Aves y Flores

**Alimenta las aves y colorea las flores.**

Objetivos:

- Alimenta 30 aves.
- Colorea 35 flores.
- Tienes 45 segundos.

Mostrar un botón:

`Comenzar`

El tiempo NO debe comenzar hasta que el jugador presione `Comenzar`.

---

# Fin de la partida

Cuando el contador llegue a 0:

1. Detener inmediatamente nuevos spawns.
2. Evitar nuevas interacciones.
3. Detener o destruir timers del gameplay.
4. Mostrar pantalla de resultados.

---

# Victoria

Si:

```js
birdsFed >= 30 && flowersPainted >= 35
```

mostrar una pantalla de victoria.

Ejemplo:

# ¡Lo lograste!

- Aves alimentadas: 38
- Flores pintadas: 41

Después mostrar un mensaje relacionado con Mateo 6:25–34.

El concepto que debe comunicar es:

**Dios alimenta a las aves y viste las flores del campo. Si Él cuida de ellas, cuánto más cuidará de nosotros.**

Agregar la referencia:

**Mateo 6:25–34**

No incluir una cita bíblica larga hardcodeada salvo que ya exista el texto definido en otro lugar del proyecto.

---

# Derrota

Si no se completan ambos objetivos, mostrar:

# ¡Se acabó el tiempo!

Ejemplo:

- Aves: 27 / 30
- Flores: 38 / 35

Identificar claramente cuál objetivo faltó.

Después ofrecer:

`Intentar nuevamente`

---

# Reinicio

Al presionar `Intentar nuevamente`:

- resetear el timer;
- resetear el contador de aves;
- resetear el contador de flores;
- eliminar sprites restantes;
- resetear timers;
- resetear dificultad;
- resetear el estado de todos los objetos;
- volver a comenzar limpiamente.

No deben existir timers duplicados después de reiniciar.

---

# Feedback y sensación del juego

Quiero que el juego se sienta:

- rápido;
- alegre;
- satisfactorio;
- sencillo de entender;
- progresivamente más caótico.

Cada click exitoso debe tener feedback inmediato.

Usar Tweens de Phaser para dar vida a las interacciones.

Ejemplo para ave:

```text
click
  ↓
pequeño bounce
  ↓
+1
  ↓
desaparece
```

Ejemplo para flor:

```text
tierra
  ↓
🌱
  ↓
🌷
  ↓ click
🌸 coloreada
  ↓
+1
```

---

# Sistema de spawn

No quiero que la lógica dependa de crear manualmente cada objeto.

Crear sistemas reutilizables como:

```js
spawnBird();
spawnFlower();
feedBird(bird);
paintFlower(flower);
```

Mantener colecciones o grupos de objetos activos cuando sea apropiado.

Los parámetros importantes deben encontrarse en una configuración central.

---

# Requisito importante de balance

Los objetivos deben ser alcanzables.

No implementar valores de spawn que hagan matemáticamente imposible conseguir:

- 30 aves;
- 35 flores;

en 45 segundos.

Debe existir un margen razonable de error.

Idealmente, un jugador promedio que interactúe correctamente debería tener suficientes oportunidades para alcanzar aproximadamente:

- 40–50 aves potenciales;
- 45–55 flores potenciales;

durante una partida.

Esto permite que perder algunas oportunidades no provoque automáticamente una derrota.

No utilizar literalmente una lógica de "1.2 aves nuevas por segundo" o "1.3 flores nuevas por segundo" como requisito rígido.

En su lugar, utilizar una curva de spawn configurable.

Ejemplo:

- pocas aves al inicio;
- más aves en la mitad de la partida;
- varias aves o spawns mucho más frecuentes durante los últimos segundos.

La dificultad debe sentirse progresiva.

---

# Arquitectura

Mantener separado:

- configuración;
- estado del juego;
- spawning;
- interacción;
- HUD;
- resultados;
- manejo de assets.

Evitar crear toda la lógica dentro del método `create()` de una sola Scene.

Si el proyecto actual ya tiene una arquitectura establecida, respetarla.

---

# Instrucciones para Codex antes de programar

Antes de realizar cambios:

1. Inspeccionar la estructura actual del proyecto.
2. Identificar cómo están implementados los otros juegos.
3. Revisar específicamente la carpeta `birds-and-flowers`.
4. Identificar los assets disponibles para aves.
5. Identificar los assets disponibles para flores.
6. Identificar si existen estados coloreados y sin colorear.
7. Identificar cómo se cargan actualmente los assets.
8. Reutilizar componentes, helpers, estilos y patrones existentes siempre que sea posible.
9. Evitar duplicar código que ya exista en el proyecto.
10. Implementar el Juego 5 sin romper los otros juegos.

Reutilizar assets existentes como prioridad.

No generar nuevos assets si los recursos necesarios ya existen dentro de `birds-and-flowers`.

Si algún asset necesario no existe, utilizar primero una solución con elementos nativos de Phaser antes de agregar recursos nuevos.
