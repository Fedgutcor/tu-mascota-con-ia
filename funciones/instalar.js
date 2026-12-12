/*
 * Instalar: en la página publicada (https://…github.io/…), tu mascota se instala
 * como una app, con su ícono y su ventana propia, y abre aunque no haya internet.
 *
 * - Con doble clic (file://) no hace nada: instalar exige una página publicada.
 * - Chrome y Edge muestran el botón "📲 Instalar". En Safari (Mac): Archivo →
 *   Agregar al Dock. En el celular: "Agregar a la pantalla de inicio".
 * - manifest.webmanifest dice su nombre y su ícono (icono.svg); sw.js guarda una
 *   copia de los archivos para abrir sin internet.
 * - La app instalada usa los mismos datos que la página: tu mascota, sus notas y su
 *   memoria aparecen solas.
 */
Mascota.agregarFuncion({
  nombre: "instalar",
  iniciar(M) {
    if (location.protocol !== "https:") return; // con doble clic no se puede instalar

    const manifiesto = document.createElement("link");
    manifiesto.rel = "manifest";
    manifiesto.href = "manifest.webmanifest";
    document.head.append(manifiesto);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch((e) => console.warn("[instalar] sin copia para abrir sin internet:", e.message));
    }

    // Chrome y Edge avisan cuándo se puede instalar: recién ahí aparece el botón.
    let pedido = null;
    const boton = M.boton({
      etiqueta: "📲 Instalar",
      titulo: "Instalarla como app, con su ícono",
      alPulsar: async () => {
        if (!pedido) return;
        pedido.prompt(); // el navegador pregunta; nada se instala sin tu sí
        await pedido.userChoice;
        pedido = null;
        boton.hidden = true;
      },
    });
    boton.hidden = true;
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault(); // que espere a tu clic
      pedido = e;
      boton.hidden = false;
    });
    window.addEventListener("appinstalled", () => {
      boton.hidden = true;
      M.decir("¡Listo! Ya me puedes abrir como una app.");
    });
  },
});
