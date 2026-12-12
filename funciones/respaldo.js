/*
 * Respaldo: descarga a tu mascota en un archivo y vuelve a cargarla.
 *
 * Sirve para pasarla a otro navegador, a otro computador o a la mascota de
 * escritorio (carpeta escritorio/), y para no perderla si se borran los datos del
 * navegador.
 *
 * - El archivo lleva lo que la mascota guarda en este navegador (su personaje,
 *   notas, tareas, memoria...) MENOS tu clave de Groq: nunca sale, ni aunque la
 *   hayas pegado en una nota.
 * - Cargar un respaldo reemplaza lo que había, después de preguntarte.
 * - Lee localStorage directo (y no con M.leer) porque necesita ver todo lo guardado.
 * - Las reglas (armar y leer el archivo) tienen pruebas: pruebas/respaldo.prueba.js.
 */
(function () {
  // Todo vive dentro de esta función: así las reglas se usan entre ellas sin
  // dejar variables sueltas en la página.
  const PREFIJO = "mascota:";
  const FORMATO = "tu-mascota-respaldo";
  const VERSION = 1;
  const NUNCA = /clave|token|secret|password|contrase/i; // datos que no salen ni entran
  const CLAVE_GROQ = /gsk_[A-Za-z0-9]{8,}/g;
  const NOMBRE_VALIDO = /^[a-z0-9][a-z0-9:_-]{0,79}$/i;
  const MAXIMO = 5000000; // letras por dato: más de lo que un navegador deja guardar

  // El respaldo que se descarga, a partir de lo guardado ({ nombre: texto }).
  function armar(datos, fecha) {
    const limpios = {};
    for (const [nombre, valor] of Object.entries(datos || {})) {
      if (NUNCA.test(nombre) || typeof valor !== "string") continue;
      limpios[nombre] = valor.replace(CLAVE_GROQ, "gsk_[quitada]");
    }
    return { formato: FORMATO, version: VERSION, fecha: fecha.toISOString(), datos: limpios };
  }

  // Lee un archivo de respaldo: { ok: true, datos } o { ok: false, mensaje }.
  function leer(texto) {
    const noEs = { ok: false, mensaje: "Ese archivo no es un respaldo de mascota." };
    let r;
    try {
      r = JSON.parse(texto);
    } catch (e) {
      return noEs;
    }
    if (!r || typeof r !== "object" || Array.isArray(r) || r.formato !== FORMATO) return noEs;
    if (typeof r.version !== "number" || r.version > VERSION) {
      return { ok: false, mensaje: "Este respaldo es de una versión más nueva de la mascota: actualiza tu copia." };
    }
    if (!r.datos || typeof r.datos !== "object" || Array.isArray(r.datos)) return noEs;
    const datos = {};
    for (const [nombre, valor] of Object.entries(r.datos)) {
      if (NUNCA.test(nombre)) continue;
      if (!NOMBRE_VALIDO.test(nombre) || typeof valor !== "string" || valor.length > MAXIMO) {
        return { ok: false, mensaje: "El respaldo trae datos que no son de la mascota." };
      }
      try {
        JSON.parse(valor);
      } catch (e) {
        return { ok: false, mensaje: `El respaldo está dañado (el dato «${nombre}» no se puede leer).` };
      }
      datos[nombre] = valor;
    }
    if (datos["personaje-montado"] && typeof Nucleo !== "undefined") {
      const p = JSON.parse(datos["personaje-montado"]);
      if (p !== null && Nucleo.validarPersonaje(p).errores.length) {
        return { ok: false, mensaje: "El personaje de este respaldo está dañado: vuelve a montarlo con montar.html." };
      }
    }
    return { ok: true, datos };
  }

  // mascota-<nombre>-<año-mes-día>.json, sin tildes ni caracteres raros.
  function nombreArchivo(nombre, fecha) {
    const limpio = String(nombre || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const dos = (n) => String(n).padStart(2, "0");
    const dia = `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
    return `mascota-${limpio ? limpio + "-" : ""}${dia}.json`;
  }

  Mascota.agregarFuncion({
    nombre: "respaldo",
    reglas: { armar, leer, nombreArchivo },
    iniciar(M, reglas) {
      const panel = M.panel("💾 Respaldo");
      M.boton({ etiqueta: "💾 Respaldo", titulo: "Descargar o cargar tu mascota", alPulsar: () => panel.alternar() });

      const crear = (etiqueta, props = {}) => Object.assign(document.createElement(etiqueta), props);
      const descargar = crear("button", { type: "button", textContent: "⬇️ Descargar mi mascota" });
      const etiqueta = crear("label", { className: "respaldo-cargar", textContent: "⬆️ Cargar un respaldo: " });
      const archivo = crear("input", { type: "file", accept: ".json,application/json" });
      etiqueta.append(archivo);
      const aviso = crear("p", { className: "respaldo-nota", hidden: true });
      aviso.setAttribute("role", "status");
      panel.cuerpo.append(
        crear("p", {
          className: "respaldo-nota",
          textContent: `Un archivo con ${M.nombre} y todo lo que guarda en este navegador. Sirve para llevarla a otro navegador, a otro computador o a tu escritorio. Nunca lleva tu clave de Groq.`,
        }),
        descargar,
        etiqueta,
        aviso
      );

      function avisar(texto) {
        aviso.textContent = texto;
        aviso.hidden = !texto;
      }

      function guardados() {
        const datos = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(PREFIJO)) datos[k.slice(PREFIJO.length)] = localStorage.getItem(k);
        }
        return datos;
      }

      descargar.addEventListener("click", () => {
        let datos;
        try {
          datos = guardados();
        } catch (e) {
          avisar("Tu navegador no me deja leer lo guardado (¿ventana privada?).");
          return;
        }
        // Si tu mascota viene de tu personaje.js, también va: así el archivo basta solo.
        if (!datos["personaje-montado"] && M.origen === "archivo" && !Nucleo.esEjemplo(M.personaje)) {
          datos["personaje-montado"] = JSON.stringify(M.personaje);
        }
        const respaldo = reglas.armar(datos, new Date());
        const url = URL.createObjectURL(new Blob([JSON.stringify(respaldo)], { type: "application/json" }));
        const enlace = crear("a", { href: url, download: reglas.nombreArchivo(M.nombre, new Date()) });
        document.body.append(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        avisar(`Listo: descargué a ${M.nombre}. Guarda el archivo; tu clave de Groq no va en él.`);
      });

      archivo.addEventListener("change", () => {
        const elegido = archivo.files && archivo.files[0];
        if (!elegido) return;
        const lector = new FileReader();
        lector.onload = () => cargar(String(lector.result));
        lector.onerror = () => avisar("No pude leer ese archivo.");
        lector.readAsText(elegido);
        archivo.value = ""; // para poder elegir el mismo archivo otra vez
      });

      function cargar(texto) {
        const r = reglas.leer(texto);
        if (!r.ok) {
          avisar(r.mensaje);
          return;
        }
        if (!confirm(`Esto reemplaza a ${M.nombre} y todo lo que guarda en este navegador por lo del respaldo. ¿Sigo?`)) return;
        let antes;
        try {
          antes = guardados();
          const vaciar = () => Object.keys(guardados()).filter((k) => !NUNCA.test(k)).forEach((k) => localStorage.removeItem(PREFIJO + k));
          try {
            vaciar();
            for (const [k, v] of Object.entries(r.datos)) localStorage.setItem(PREFIJO + k, v);
          } catch (e) {
            // No cupo: se deja todo como estaba.
            vaciar();
            for (const [k, v] of Object.entries(antes)) localStorage.setItem(PREFIJO + k, v);
            throw e;
          }
        } catch (e) {
          avisar("No pude cargarlo: no cupo en este navegador o está en ventana privada. No cambié nada.");
          return;
        }
        avisar("Listo: recargando…");
        location.reload();
      }

      const estilo = document.createElement("style");
      estilo.textContent = `
        .respaldo-nota { font-size: .85rem; margin: .4rem 0; }
        .respaldo-cargar { display: block; margin: .6rem 0; font-size: .9rem; }
        .respaldo-cargar input { max-width: 100%; }
      `;
      document.head.append(estilo);
    },
  });
})();
