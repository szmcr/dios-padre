# La Estación del Padre

Juego de escape-room bíblico basado en **Mateo 7:7–11**. Los jugadores completan 6 minijuegos y responden una verificación final para revelar la identidad **PADRE** y el fragmento número **4**.

---

## Requisitos

- Navegador moderno (Chrome, Firefox, Edge)
- Python 3 instalado (para el servidor local)

> **Importante:** El juego requiere un servidor HTTP local. Chrome bloquea la carga de recursos desde el protocolo `file://`, por lo que no funciona abriendo `index.html` directamente.

---

## Cómo correr el juego

### Opción 1 — Python (recomendado)

```bash
# Navega a la carpeta del proyecto
cd ruta/a/LaTransfiguración

# Inicia el servidor
python -m http.server 8080
```

Luego abre en el navegador:

```
http://127.0.0.1:8080
```

### Opción 2 — Node.js (si tienes `npx`)

```bash
npx serve . -p 8080
```

---

## Flujo del juego

1. **Pantalla de inicio** — Título "LA ESTACIÓN DEL PADRE", referencia Mateo 7:7–11. Presiona **ENTRAR**.
2. **Menú principal** — Hub con 6 tarjetas de minijuegos en cuadrícula 3×2. El botón **VERIFICACIÓN FINAL** se desbloquea al completar todos.
3. **Minijuegos** — Completa los 6 desafíos:
   - Equilibrio de Pedro (balance mechanics)
   - Ilumina el camino (PathLight)
   - Defensa rítmica (RhythmDefense)
   - Busca la oveja (SearchSheep)
   - y más...
4. **Verificación Final** — 3 preguntas rotativas sobre Mateo 7:7–11. Responde correctamente para avanzar.
5. **Resultado** — Reveal animado: **PADRE** → **4** → "Guarda este número."

---

## Controles

| Acción | Control |
|---|---|
| Navegar / Seleccionar | Mouse / clic |
| Minijuego de balance | Teclas ← → o A D |

---

## Música

El control de música aparece en la esquina superior derecha. Puedes activar/desactivar y ajustar el volumen con el slider.

---

## Estructura del proyecto

```
index.html              — Punto de entrada
js/
  GameData.js           — Estado global y helper buildMountainBg()
  main.js               — Configuración de Phaser y lista de escenas
  scenes/
    StartScene.js
    MenuScene.js
    PedroBalanceScene.js
    PathLightScene.js
    RhythmDefenseScene.js
    SearchSheepScene.js
    VerificationScene.js
    ResultScene.js
sprites/                — Assets gráficos
music/                  — Soundtrack del juego
```
