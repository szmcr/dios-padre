# Juego 4 — Mateo 18:12–14: La oveja perdida

## Concepto

Crear un minijuego tipo **platformer 2D** basado en **Mateo 18:12–14**, la parábola de la oveja perdida.

El jugador controla a un **pastor** que descubre que una oveja falta de su rebaño y debe salir a buscarla.

La idea es representar visualmente la búsqueda de la oveja perdida mediante un nivel de plataformas con obstáculos y enemigos.

## Introducción del nivel

Al iniciar el minijuego debe mostrarse brevemente al pastor junto a su rebaño.

Debe quedar claro que falta una oveja.

Puede mostrarse un mensaje corto como:

> **“Una oveja se ha perdido. Ve y encuéntrala.”**

Después de este mensaje comienza el nivel.

## Objetivo del jugador

El jugador debe:

1. controlar al pastor;
2. avanzar por el mapa;
3. superar plataformas y obstáculos;
4. esquivar o sobrevivir a los enemigos;
5. llegar hasta la oveja perdida al final del nivel.

Cuando el pastor alcanza la oveja, el minijuego se considera completado.

## Tipo de juego

El juego debe ser un **platformer lateral 2D**.

La cámara debe seguir al jugador horizontalmente mientras avanza por el nivel.

El mapa debe construirse utilizando **tilemaps**.

## Diseño del mapa

Crear un mapa de **dificultad media**.

No debe ser extremadamente difícil, pero tampoco debe poder completarse simplemente caminando hacia la derecha.

El nivel debe incluir:

- plataformas a distintas alturas;
- espacios que obliguen al jugador a saltar;
- cambios de altura;
- zonas donde sea necesario calcular el salto;
- algunos caminos más estrechos;
- pequeñas secciones donde haya que esperar o esquivar enemigos;
- obstáculos naturales como rocas, árboles, arbustos o desniveles;
- algunas zonas donde caer implique recibir daño o regresar a un punto seguro.

El nivel debe sentirse como un recorrido de búsqueda por el campo o la montaña.

Evitar un mapa completamente plano.

## Duración esperada

El nivel debería durar aproximadamente **2–4 minutos** para un jugador promedio.

Debe poder repetirse rápidamente en caso de perder.

## Movimiento del jugador

El pastor debe poder:

- caminar hacia la izquierda;
- caminar hacia la derecha;
- saltar.

Controles sugeridos:

- **A / Flecha izquierda** → mover a la izquierda;
- **D / Flecha derecha** → mover a la derecha;
- **W / Flecha arriba / Espacio** → saltar.

El movimiento debe sentirse preciso y responsivo.

## Recursos del juego

El juego tiene los recursos en la carpeta /sprites/search-sheep.

## Animación de caminar

El sprite sheet disponible del pastor contiene animación de caminata.

Utilizar esa animación cuando el personaje se desplace horizontalmente.

Cuando el personaje esté quieto puede utilizarse un frame estático del mismo sprite sheet.

## Animación del salto

El sprite sheet del pastor **no contiene una animación específica para saltar**.

Para simular el salto, utilizar el mismo sprite del personaje aplicando un efecto de **squash and stretch**.

### Al iniciar el salto

El personaje debe:

- comprimirse ligeramente en altura;
- ensancharse ligeramente.

Esto debe durar muy poco tiempo para simular que toma impulso.

### Mientras asciende

El personaje debe:

- estirarse ligeramente en vertical;
- hacerse un poco más estrecho.

### Cerca del punto más alto

Debe regresar aproximadamente a sus proporciones normales.

### Al caer

Puede estirarse ligeramente en vertical nuevamente.

### Al tocar el suelo

Aplicar brevemente otro efecto de compresión antes de regresar al tamaño normal.

El efecto debe ser sutil y no deformar demasiado al personaje.

La intención es hacer que el salto se sienta animado aunque no exista un sprite específico para esa acción.

## Plataformas y colisiones

El jugador debe colisionar correctamente con:

- suelo;
- plataformas;
- paredes;
- obstáculos sólidos.

No debe poder atravesar tiles sólidos.

El sistema de plataformas debe permitir:

- subir saltando;
- caer desde plataformas;
- recorrer desniveles.

## Enemigos

El nivel debe incluir enemigos que representen peligros durante la búsqueda.

No tienen que tener una interpretación bíblica específica.

Pueden ser, por ejemplo:

- animales salvajes;
- criaturas del bosque;
- serpientes;
- lobos;
- enemigos simples que patrullen una zona.

Los enemigos deben tener comportamientos sencillos.

Ejemplos:

- caminar de izquierda a derecha entre dos puntos;
- quedarse en una zona específica;
- acercarse al jugador cuando entra en cierto rango.

No es necesario implementar enemigos complejos.

## Daño

Los enemigos deben poder hacer daño al pastor.

El jugador debe tener un sistema simple de vida.

Ejemplo:

**3 corazones**

Cuando un enemigo toca al jugador:

1. pierde un corazón;
2. recibe un pequeño empujón o knockback;
3. obtiene unos segundos de invulnerabilidad para evitar perder varias vidas inmediatamente.

Debe existir feedback visual cuando recibe daño.

Por ejemplo:

- parpadeo del sprite;
- pequeño flash;
- sonido;
- efecto de retroceso.

## Derrota

Si el jugador pierde todos sus corazones:

Mostrar:

# INTÉNTALO DE NUEVO

Después debe reiniciarse el nivel desde el inicio.

No debe existir un límite de intentos.

## Caídas

Si existen precipicios o zonas fuera del mapa:

- caer debe quitar vida o provocar una derrota del intento;
- el jugador debe regresar al último punto seguro o al inicio.

Para mantener el juego sencillo, también es válido que una caída reinicie directamente al jugador en el comienzo del nivel conservando las vidas restantes.

## La oveja perdida

La oveja debe encontrarse en una zona claramente diferenciada al final del nivel.

No debe ser visible desde el punto inicial.

Puede encontrarse, por ejemplo:

- detrás de una zona elevada;
- cerca de un árbol;
- en una pequeña plataforma;
- en una zona apartada del camino principal.

Cuando el pastor llegue suficientemente cerca de la oveja, debe activarse automáticamente la condición de victoria.

## Final del nivel

Cuando el jugador encuentra la oveja:

1. detener el movimiento normal;
2. mostrar al pastor junto a la oveja;
3. mostrar un pequeño efecto positivo o animación;
4. marcar el desafío como completado.

Mostrar:

# OVEJA ENCONTRADA

Debajo:

**Mateo 18:12–14**

Puede aparecer una frase breve relacionada con el pasaje:

> **“No es la voluntad de vuestro Padre que se pierda uno de estos pequeños.”**

Después mostrar:

# DESAFÍO COMPLETADO

Botón:

**VOLVER AL MENÚ**

## Integración con el menú principal

Al presionar **VOLVER AL MENÚ**:

- regresar al menú principal de la estación;
- marcar **Mateo 18:12–14** como completado;
- mostrar un check sobre la tarjeta;
- aplicar el overlay verde de desafío completado;
- mostrar el texto **COMPLETADO**;
- conservar este estado durante el resto de la sesión.

## Estilo visual

El nivel debe sentirse como una zona natural de búsqueda.

Puede utilizar:

- pasto;
- tierra;
- árboles;
- rocas;
- montañas;
- arbustos;
- pequeñas plataformas naturales.

El estilo debe mantenerse consistente con los sprites y tilesets ya en la carpeta asignada.

La atmósfera puede ser aventurera.

## Prioridad del gameplay

La dificultad debe venir principalmente de:

- plataformas;
- saltos;
- movimiento;
- esquivar enemigos;
- administrar los corazones.

No agregar puzzles complejos ni preguntas bíblicas dentro del nivel.

El contenido bíblico funciona como contexto y como cierre del minijuego.
