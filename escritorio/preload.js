/*
 * Corre dentro de la página de la mascota, antes que sus scripts. Ve la página,
 * pero la página no lo ve a él ni recibe ningún poder nuevo. Hace dos cosas:
 *
 * 1. Mira por dónde va el mouse: sobre la mascota, un botón, un panel o un aviso,
 *    la ventana recibe los clics; en lo vacío, los deja pasar a lo que hay detrás.
 * 2. Pone el botón "⏻ Salir" en la barra.
 */
const { ipcRenderer } = require("electron");

const INTERACTIVO = ".mascota, #barra button, .panel, #aviso";
let atraviesa = true;

window.addEventListener(
  "mousemove",
  (e) => {
    if (e.buttons) return; // arrastrando: nunca soltar los clics a la mitad
    const debajo = document.elementFromPoint(e.clientX, e.clientY);
    const sobre = Boolean(debajo && debajo.closest(INTERACTIVO));
    if (sobre !== atraviesa) return; // nada cambió
    atraviesa = !sobre;
    ipcRenderer.send("mascota:atravesar", atraviesa);
  },
  true
);

window.addEventListener("load", () => {
  const barra = document.getElementById("barra");
  if (!barra) return;
  const salir = document.createElement("button");
  salir.type = "button";
  salir.textContent = "⏻ Salir";
  salir.title = "Cerrar la mascota de escritorio";
  salir.addEventListener("click", () => ipcRenderer.send("mascota:salir"));
  barra.append(salir);
});
