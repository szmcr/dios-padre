## Diseño del mapa y narrativa inicial

El juego debe desarrollarse en un mapa 2D de plataformas construido completamente con elementos de Phaser. No se debe depender de un tilemap diseñado manualmente; el escenario debe generarse y componerse mediante objetos, sprites, shapes, físicas y plataformas creadas desde Phaser.

### Estilo general del mapa

El escenario debe representar un entorno natural amplio, como un valle o zona montañosa donde un pastor está buscando una oveja perdida.

El mapa debe incluir:

- Montañas y elevaciones.
- Plataformas naturales de diferentes alturas.
- Ríos y zonas de agua.
- Puentes o zonas para cruzar el río.
- Cuerdas que permitan subir y bajar entre niveles.
- Acantilados.
- Pequeñas cuevas o pasos entre montañas.
- Rocas y obstáculos.
- Vegetación.
- Árboles, arbustos y elementos decorativos.
- Zonas altas y bajas que obliguen al jugador a desplazarse verticalmente.
- Caminos alternativos sencillos, siempre manteniendo claro el camino principal.

Todos estos elementos deben construirse usando Phaser, por ejemplo:

- `Phaser.GameObjects.Rectangle`
- `Phaser.GameObjects.Image`
- `Phaser.GameObjects.Sprite`
- `Phaser.GameObjects.TileSprite`
- `Phaser.GameObjects.Graphics`
- físicas de Phaser Arcade
- grupos estáticos para plataformas
- tweens y animaciones
- máscaras o shapes para efectos visuales

Las montañas pueden construirse con imágenes, polígonos o formas de Phaser.

Los ríos deben tener animación visual para simular movimiento del agua, utilizando por ejemplo `TileSprite`, tweens o desplazamiento de textura.

Las plataformas deben tener colisiones físicas.

Las cuerdas deben funcionar como elementos interactivos. Cuando el jugador esté cerca de una cuerda y presione arriba o abajo, debe poder subir o bajar por ella. Mientras esté en la cuerda:

- la gravedad puede reducirse o desactivarse temporalmente;
- el movimiento horizontal debe limitarse;
- el jugador debe poder salir de la cuerda al llegar arriba o abajo.

El mapa debe sentirse como un recorrido de aventura y no como una secuencia completamente plana.

---

## Inicio del juego — nombre del jugador

Antes de comenzar el nivel, debe aparecer una pantalla inicial donde el jugador ingrese su nombre.

Mostrar:

**"¿Cuál es tu nombre?"**

El jugador debe escribir su nombre en un campo de texto y confirmar con un botón:

**"Comenzar"**

El nombre debe guardarse durante toda la partida, por ejemplo:

```js
game.registry.set('playerName', playerName);