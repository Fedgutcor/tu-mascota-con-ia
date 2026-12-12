# Tu mascota en el escritorio

Tu mascota sale del navegador y queda **libre sobre tu escritorio**: sin ventana alrededor,
siempre encima de lo que estés haciendo. La arrastras a cualquier parte de la pantalla, y
lo que no es ella (el espacio vacío) deja pasar los clics a lo que hay detrás.

Es opcional y va **para la casa**: necesita instalar Node.js y descargar Electron (unos
100 MB), y eso no cabe en la clase. La página de tu mascota no depende de esta carpeta:
con doble clic en `index.html` sigue funcionando igual.

¿Sólo quieres que tenga su ícono y su ventana propia? Instálala desde tu página publicada
con **📲 Instalar** (bloque 7 de la guía): no hace falta nada de esto.

## Lo que necesitas

- Tu carpeta de la mascota, con tu `personaje/personaje.js` (la del bloque 5).
- [Node.js](https://nodejs.org/), la versión **LTS**. Instálalo como cualquier programa.
- Windows o Mac. En Linux también arranca, pero en una ventana chica (abajo te explico).

## Cómo arrancarla

1. Abre una terminal **dentro de la carpeta `escritorio`**:
   - Windows: abre la carpeta en el Explorador, escribe `powershell` en la barra de la
     dirección y pulsa Enter.
   - Mac: abre la app **Terminal**, escribe `cd ` (con un espacio al final), arrastra la
     carpeta `escritorio` a la ventana y pulsa Enter.
2. La primera vez, escribe esto y espera a que termine (descarga Electron):

   ```
   npm install
   ```

3. Cada vez que la quieras abrir:

   ```
   npm start
   ```

Para cerrarla pulsa **⏻ Salir** en su barra (o ciérrala desde la barra de tareas o el Dock).

En la terminal de Windows (PowerShell 5), escribe un comando por línea: `&&` no funciona.

## Trae tu mascota y su memoria

La de escritorio guarda sus datos **aparte** de tu navegador: la primera vez arranca sin
tus notas, sin tu memoria y, si la montaste con `montar.html`, sin tu personaje. Para
traerlos:

1. En tu navegador, abre tu mascota y pulsa **💾 Respaldo → ⬇️ Descargar mi mascota**.
2. En la de escritorio, pulsa **💾 Respaldo → ⬆️ Cargar un respaldo** y elige ese archivo.

El respaldo nunca lleva tu clave de Groq: si quieres conversar, pégala otra vez en
**🗣️ Conversar**.

## Cómo sabes que funciona

- [ ] Con `npm start` aparece tu mascota sobre el escritorio, sin fondo ni marco.
- [ ] La arrastras por toda la pantalla y se queda encima de las otras ventanas.
- [ ] Haces clic en el espacio vacío y el clic le llega a lo que hay detrás.
- [ ] Cargas tu respaldo y aparecen tu mascota y sus recuerdos.
- [ ] **⏻ Salir** la cierra, y al volver a abrirla sigue con tus datos.

## Qué puede y qué no puede hacer

- La ventana sólo abre tu mascota (`index.html`). Los enlaces, como la página de claves de
  Groq, se abren en tu navegador.
- La página **no tiene acceso** a tus archivos ni a tu computador: la abre como una página
  web cualquiera (`contextIsolation`, `sandbox`, sin `nodeIntegration`).
- En Linux, Electron no avisa por dónde pasa el mouse cuando la ventana deja pasar clics.
  Por eso ahí es una ventana chica en la esquina de abajo, que recibe todos sus clics.

## Cómo está hecha

| Archivo | Qué hace |
|---|---|
| `main.js` | abre la ventana transparente, sin marco y siempre encima, y carga `../index.html` |
| `preload.js` | mira por dónde va el mouse: sobre la mascota, un botón o un panel, la ventana recibe el clic; en lo vacío, lo deja pasar. También pone **⏻ Salir** |
| `ventana.js` | las decisiones, sin Electron: así se prueban con `node --test` (`tests/escritorio.test.js`) |
| `package.json` | dice que es una app de Electron y cómo se arranca |

`main.js` no toca `mascota/`: le quita el fondo a la página con CSS al cargarla y esconde
**🪟 Flotar**, que aquí no hace falta.

## Para ir más allá

- Empaquetarla como un programa (`.exe` o `.app`) para abrirla con doble clic, con
  [electron-builder](https://www.electron.build/).
- Que arranque sola al prender el computador (`app.setLoginItemSettings`).
- Un ícono en la bandeja del sistema para mostrarla y esconderla (`Tray`).
