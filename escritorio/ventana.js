/*
 * Las decisiones de la mascota de escritorio, sin Electron: así se prueban con
 * `node --test` (tests/escritorio.test.js) aunque Electron no esté instalado.
 */
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// En Linux, Electron no avisa por dónde pasa el mouse mientras la ventana deja pasar
// los clics. Ahí la ventana es chica, en una esquina, y recibe todos sus clics.
function dejaPasarClics(plataforma) {
  return plataforma !== "linux";
}

// La ventana: transparente, sin marco, siempre encima y, en Windows y Mac, del tamaño
// de la pantalla (menos la barra de tareas o el Dock).
function opcionesVentana(area, plataforma, preload) {
  const lugar = dejaPasarClics(plataforma)
    ? { x: area.x, y: area.y, width: area.width, height: area.height }
    : { x: area.x + area.width - 420, y: area.y + area.height - 560, width: 420, height: 560 };
  return {
    ...lugar,
    title: "Mi mascota",
    show: false, // se muestra cuando ya no tiene fondo: sin parpadeo
    transparent: true,
    backgroundColor: "#00000000",
    frame: false,
    hasShadow: false,
    resizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    webPreferences: {
      preload,
      contextIsolation: true, // la página no ve lo que hace preload.js
      nodeIntegration: false, // la página no tiene Node: ni archivos ni programas
      sandbox: true,
      spellcheck: false,
    },
  };
}

// ¿Esta dirección es la mascota (index.html de esta copia)? Sólo ella se abre adentro.
function esLaMascota(url, index, plataforma = process.platform) {
  try {
    const u = new URL(url);
    if (u.protocol !== "file:") return false;
    // Las dos rutas decodificadas: una carpeta con espacios o tildes llega con %20.
    const pedida = decodeURIComponent(u.pathname);
    const propia = decodeURIComponent(pathToFileURL(path.resolve(index)).pathname);
    // En Windows la unidad puede llegar como c: o C:.
    return plataforma === "win32" ? pedida.toLowerCase() === propia.toLowerCase() : pedida === propia;
  } catch (e) {
    return false;
  }
}

// ¿Se puede abrir en tu navegador? Sólo páginas https (la de las claves de Groq,
// Open-Meteo...): nada de archivos ni de otros esquemas.
function esExternaSegura(url) {
  try {
    return new URL(url).protocol === "https:";
  } catch (e) {
    return false;
  }
}

// Lo que cambia en el escritorio: sin fondo (detrás se ve tu escritorio) y sin
// 🪟 Flotar, porque ya está encima de todo. No toca mascota/: se inyecta al cargar.
const CSS_ESCRITORIO = `
  html, body { background: transparent !important; }
  #barra button[title="Ventanita encima de todo"] { display: none !important; }
  .mensaje-flotando { display: none !important; }
`;

module.exports = { dejaPasarClics, opcionesVentana, esLaMascota, esExternaSegura, CSS_ESCRITORIO };
