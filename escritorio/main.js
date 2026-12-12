/*
 * Mascota de escritorio: abre tu mascota (el index.html de esta copia) en una
 * ventana transparente, sin marco y siempre encima, del tamaño de tu pantalla. Lo
 * vacío deja pasar los clics a lo que hay detrás: la puedes arrastrar por todo tu
 * escritorio mientras trabajas.
 *
 * Arranca:  npm install (una vez) y npm start, dentro de esta carpeta.
 * Se cierra: con "⏻ Salir" en su barra (o desde la barra de tareas o el Dock).
 * Sus datos: los de Electron, aparte de los de tu navegador. Para traer tu mascota y
 * su memoria, usa 💾 Respaldo: descarga en el navegador, carga aquí.
 */
const { app, BrowserWindow, ipcMain, screen, shell } = require("electron");
const path = require("node:path");
const { dejaPasarClics, opcionesVentana, esLaMascota, esExternaSegura, CSS_ESCRITORIO } = require("./ventana.js");

const INDEX = path.join(__dirname, "..", "index.html");

// Para probarla sin tocar tus datos: MASCOTA_DATOS=/una/carpeta/vacia npm start
if (process.env.MASCOTA_DATOS) app.setPath("userData", process.env.MASCOTA_DATOS);

app.whenReady().then(() => {
  const atraviesa = dejaPasarClics(process.platform);
  const ventana = new BrowserWindow(opcionesVentana(screen.getPrimaryDisplay().workArea, process.platform, path.join(__dirname, "preload.js")));
  ventana.setAlwaysOnTop(true, "floating");
  ventana.setVisibleOnAllWorkspaces(true);
  if (atraviesa) ventana.setIgnoreMouseEvents(true, { forward: true });

  // Cada vez que carga (también al recargar): sin fondo, y recién ahí se muestra.
  ventana.webContents.on("dom-ready", async () => {
    await ventana.webContents.insertCSS(CSS_ESCRITORIO);
    if (!ventana.isVisible()) ventana.showInactive();
  });

  ipcMain.on("mascota:atravesar", (e, si) => {
    if (atraviesa && e.sender === ventana.webContents) ventana.setIgnoreMouseEvents(si === true, { forward: true });
  });
  ipcMain.on("mascota:salir", (e) => {
    if (e.sender === ventana.webContents) app.quit();
  });

  // Los enlaces (la página de claves de Groq, el crédito de Open-Meteo) se abren en tu
  // navegador; dentro de la ventana sólo vive la mascota.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (esExternaSegura(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  ventana.webContents.on("will-navigate", (e, url) => {
    if (esLaMascota(url, INDEX)) return;
    e.preventDefault();
    if (esExternaSegura(url)) shell.openExternal(url);
  });

  ventana.loadFile(INDEX);
});

app.on("window-all-closed", () => app.quit());
