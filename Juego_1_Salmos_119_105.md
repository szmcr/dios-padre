# Juego 1 — Salmos 119:105

## Concepto

Crear un minijuego en perspectiva **top-down** basado en **Salmos 119:105**.

La idea del juego es representar que la Palabra de Dios ilumina el camino.

## Objetivo del jugador

El jugador debe recorrer un camino estrecho que cambia varias veces de dirección hasta llegar al final.

Si el personaje sale del camino o cae fuera de la plataforma, pierde el intento y vuelve al inicio.

El objetivo final es llegar hasta una representación simbólica de Dios, por ejemplo una **nube brillante o una presencia luminosa**.

## Inicio del nivel

Al comenzar el minijuego:

1. Mostrar el personaje en el punto inicial.
2. El camino completo debe iluminarse claramente durante aproximadamente **2–3 segundos**.
3. Durante ese tiempo el jugador puede observar y memorizar la ruta.
4. Después, la iluminación del camino debe apagarse.
5. El escenario queda oscuro y el jugador solo puede ver claramente al personaje y una pequeña zona alrededor de él.

El jugador debe intentar recordar el recorrido y seguirlo correctamente.

## Personaje

Usar a Pedro.

## Camino

El camino se debe de generar proceduralmente en cada partida.

El camino debe:

- ser relativamente estrecho;
- tener varios cambios de dirección;
- incluir curvas o giros de 90 grados;
- evitar ser completamente recto;
- requerir que el jugador recuerde por dónde avanzar.

El camino debe de ser rectangulos de algún color que contraste con lo oscuro del fondo.

La cámara debe permanecer en perspectiva **top-down** durante todo el nivel.

## Movimiento

El jugador debe poder mover al personaje con controles simples:

- WASD;
- o flechas del teclado.

El movimiento debe sentirse preciso para que el reto dependa de recordar el camino y no de controles difíciles.

## Caída o error

Si el personaje sale del camino:

1. El intento termina.
2. El personaje vuelve automáticamente al punto inicial.
3. El camino vuelve a iluminarse durante **2–3 segundos**.
4. Después vuelve a apagarse.
5. El jugador puede intentarlo nuevamente.

No debe existir un límite de intentos.

## Final del camino

Al final de la plataforma debe existir una representación visual simbólica de Dios.

Puede utilizarse:

- una nube brillante;
- una luz intensa;
- una presencia luminosa.

No utilizar una representación humana detallada de Dios.

Cuando el personaje llegue correctamente a ese punto, el minijuego se considera completado.

## Pantalla de finalización

Al completar el nivel debe aparecer un mensaje:

**DESAFÍO COMPLETADO**

Debajo:

**Salmos 119:105**

Opcionalmente puede aparecer:

> “Lámpara es a mis pies tu palabra, y lumbrera a mi camino.”

Debe existir un botón:

**VOLVER AL MENÚ**

## Estado al volver al menú principal

Cuando el jugador regrese al menú principal:

- **Salmos 119:105** debe quedar marcado como completado;
- la tarjeta correspondiente debe mostrar un check;
- debe aparecer un **overlay verde** o cambio visual claro sobre la tarjeta;
- debe mostrarse el texto **COMPLETADO**;
- el progreso de este minijuego debe mantenerse durante la sesión.

## Sensación visual

El nivel debe sentirse:

- oscuro;
- misterioso;
- sencillo;
- espiritual;
- no infantil.

La iluminación inicial del camino debe contrastar claramente con la oscuridad posterior.

La dificultad debe venir principalmente de **memorizar el camino**, no de velocidad, enemigos o controles complicados.
