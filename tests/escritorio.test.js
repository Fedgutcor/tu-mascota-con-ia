// La mascota de escritorio (escritorio/): sus decisiones viven en escritorio/ventana.js,
// sin Electron, para probarlas aquí aunque Electron no esté instalado. Lo que sí
// necesita Electron lo prueba herramientas/aceptacion/escritorio.mjs.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const V = require("../escritorio/ventana.js");

const RAIZ = path.join(__dirname, "..");
const AREA = { x: 0, y: 25, width: 1440, height: 875 };
const PRELOAD = path.join(RAIZ, "escritorio", "preload.js");
const INDEX = path.join(RAIZ, "index.html");

test("escritorio: en Windows y Mac la ventana cubre la pantalla, transparente, sin marco y siempre encima", () => {
  for (const plataforma of ["win32", "darwin"]) {
    const o = V.opcionesVentana(AREA, plataforma, PRELOAD);
    assert.deepEqual({ x: o.x, y: o.y, width: o.width, height: o.height }, AREA);
    assert.equal(o.transparent, true);
    assert.equal(o.frame, false);
    assert.equal(o.alwaysOnTop, true);
    assert.equal(o.hasShadow, false);
    assert.equal(o.show, false, "se muestra recién cuando ya no tiene fondo (sin parpadeo)");
    assert.equal(V.dejaPasarClics(plataforma), true);
  }
});

test("escritorio: la página no tiene acceso a Node ni a tus archivos", () => {
  const w = V.opcionesVentana(AREA, "win32", PRELOAD).webPreferences;
  assert.equal(w.contextIsolation, true);
  assert.equal(w.nodeIntegration, false);
  assert.equal(w.sandbox, true);
  assert.equal(w.preload, PRELOAD);
});

test("escritorio: en Linux la ventana es chica, en la esquina de abajo, y no deja pasar clics", () => {
  const o = V.opcionesVentana(AREA, "linux", PRELOAD);
  assert.equal(V.dejaPasarClics("linux"), false);
  assert.ok(o.width < AREA.width && o.height < AREA.height);
  assert.equal(o.x + o.width, AREA.x + AREA.width);
  assert.equal(o.y + o.height, AREA.y + AREA.height);
});

test("escritorio: dentro de la ventana sólo se abre la mascota; los enlaces https van a tu navegador", () => {
  const index = pathToFileURL(INDEX).href;
  assert.equal(V.esLaMascota(index, INDEX), true);
  assert.equal(V.esLaMascota(index + "?minutos=0.2", INDEX), true);
  assert.equal(V.esLaMascota(pathToFileURL(path.join(RAIZ, "montar.html")).href, INDEX), false);
  assert.equal(V.esLaMascota("file:///etc/passwd", INDEX), false);
  assert.equal(V.esLaMascota("https://console.groq.com/keys", INDEX), false);
  assert.equal(V.esLaMascota("no es una dirección", INDEX), false);
  const conEspacios = path.join(path.sep, "tmp", "Mi Mascota ñ", "index.html");
  assert.equal(V.esLaMascota(pathToFileURL(conEspacios).href, conEspacios), true, "una carpeta con espacios o tildes");
  assert.equal(V.esExternaSegura("https://console.groq.com/keys"), true);
  assert.equal(V.esExternaSegura("http://ejemplo.com"), false);
  assert.equal(V.esExternaSegura("file:///etc/passwd"), false);
  assert.equal(V.esExternaSegura("javascript:alert(1)"), false);
});

test("escritorio: sin fondo, y esconde 🪟 Flotar con el mismo título que le pone flotar.js", () => {
  assert.match(V.CSS_ESCRITORIO, /body\s*\{[^}]*background:\s*transparent\s*!important/);
  const titulo = fs.readFileSync(path.join(RAIZ, "funciones/flotar.js"), "utf8").match(/titulo:\s*"([^"]+)"/);
  assert.ok(titulo, "flotar.js ya no tiene titulo: el CSS de escritorio no la encuentra");
  assert.ok(V.CSS_ESCRITORIO.includes(`#barra button[title="${titulo[1]}"]`), "el CSS de escritorio no esconde el botón de flotar");
});

test("escritorio: arranca con npm start y la página nunca depende de esta carpeta", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(RAIZ, "escritorio/package.json"), "utf8"));
  assert.equal(pkg.main, "main.js");
  assert.equal(pkg.scripts.start, "electron .");
  assert.ok(pkg.devDependencies.electron, "falta electron en devDependencies");
  for (const html of ["index.html", "montar.html", "diagnostico.html", "pruebas.html"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(RAIZ, html), "utf8"), /escritorio\//, `${html} depende de escritorio/`);
  }
});
