/*
 * Solución de referencia · Receta 8: memoria.
 * Para usarla: copia este archivo a funciones/memoria.js y agrega en index.html
 *   <script src="funciones/memoria.js"></script>
 *
 * Lo que tu mascota sabe de ti es una lista de textos cortos guardada como
 * "recuerdos". Conversar la lee y se la manda a Groq en cada mensaje; esta función
 * la llena: con lo que escribes en su panel y con lo que le cuentas en Conversar.
 * Nunca guarda claves ni contraseñas.
 */
(function () {
  // Todo vive dentro de esta función: así las reglas se usan entre ellas sin
  // dejar variables sueltas en la página (chocarían con las de otro archivo).
  const MAXIMO = 50;
  const SECRETO = /gsk_|\bsk-|contrase(?:ñ|n)a|password|\bclave\b|\btoken\b|\bpin\b|tarjeta|c[eé]dula/i;

  // Qué se aprende de cada frase. El orden importa: «no me gusta» va antes que
  // «me gusta», o «No me gusta madrugar» se guardaría al revés.
  const PATRONES = [
    [/\b(?:recuerda|acu[eé]rdate de|no (?:te )?olvides) que\s+(.+)/i, (resto) => mayuscula(resto)],
    [/\b(?:me llamo|mi nombre es)\s+(\p{L}+)/iu, (nombre) => `Se llama ${mayuscula(nombre)}`],
    [/\b(?:estoy trabajando en|estoy haciendo|estoy creando|mi proyecto es)\s+(.+)/i, (resto) => `Proyecto: ${resto}`],
    [/\bno me gustan?\s+(.+)/i, (resto) => `No le gusta: ${resto}`],
    [/\bme (?:gustan?|encantan?)\s+(.+)/i, (resto) => `Le gusta: ${resto}`],
    [/\btengo que\s+(.+)/i, (resto) => `Pendiente: ${resto}`],
  ];

  function mayuscula(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function esSecreto(texto) {
    return SECRETO.test(String(texto));
  }

  // Para comparar sin que importen mayúsculas, tildes ni espacios de más.
  function comparable(texto) {
    return String(texto).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
  }

  // Lo que vale la pena recordar de un mensaje: como mucho uno por frase.
  function extraer(texto) {
    const frases = String(texto || "").match(/[^.!?…]+[.!?…]*/g) || [];
    const recuerdos = [];
    for (const cruda of frases) {
      const frase = cruda.trim();
      if (!frase || /[¿?]/.test(frase) || esSecreto(frase)) continue; // preguntas y secretos, no
      const limpia = frase.replace(/[.!…]+$/, "").replace(/\s+/g, " ");
      for (const [patron, armar] of PATRONES) {
        const m = limpia.match(patron);
        if (m) {
          recuerdos.push(armar(m[1].trim().slice(0, 120)));
          break;
        }
      }
    }
    return recuerdos;
  }

  // Una lista nueva con el recuerdo al final (lo más nuevo), sin repetidos y con
  // MAXIMO como mucho. No cambia la lista que recibe.
  function agregar(lista, texto) {
    const limpio = String(texto || "").trim().replace(/\s+/g, " ").slice(0, 160);
    if (!limpio || esSecreto(limpio)) return lista.slice();
    const clave = comparable(limpio);
    return [...lista.filter((r) => comparable(r) !== clave), limpio].slice(-MAXIMO);
  }

  Mascota.agregarFuncion({
    nombre: "memoria",
    reglas: { MAXIMO, esSecreto, comparable, extraer, agregar },
    iniciar(M, reglas) {
      let recuerdos = M.leer("recuerdos", []).filter((r) => typeof r === "string");
      const panel = M.panel("🧠 Memoria");
      M.boton({ etiqueta: "🧠 Memoria", alPulsar: () => panel.alternar() });

      const crear = (etiqueta, props = {}) => Object.assign(document.createElement(etiqueta), props);
      const ayuda = crear("p", {
        className: "memoria-nota",
        textContent: `Lo que ${M.nombre} sabe de ti. Lo usa al conversar. Queda sólo en este navegador y nunca guarda claves ni contraseñas.`,
      });
      const formulario = crear("form", { className: "memoria-formulario" });
      const campo = crear("input", { type: "text", maxLength: 160, placeholder: "Algo que quieres que recuerde" });
      campo.setAttribute("aria-label", "Nuevo recuerdo");
      formulario.append(campo, crear("button", { type: "submit", textContent: "Guardar" }));
      const aviso = crear("p", { className: "memoria-nota memoria-aviso", hidden: true });
      aviso.setAttribute("role", "alert");
      const cuenta = crear("p", { className: "memoria-nota" });
      const lista = crear("ul", { className: "memoria-lista" });
      const olvidarTodo = crear("button", { type: "button", textContent: "Olvidar todo" });
      panel.cuerpo.append(ayuda, formulario, aviso, cuenta, lista, olvidarTodo);

      function avisar(texto) {
        aviso.textContent = texto;
        aviso.hidden = !texto;
      }

      function guardar() {
        if (!M.guardar("recuerdos", recuerdos)) avisar("No pude guardar (¿ventana privada?): al cerrar, lo olvido.");
        dibujar();
      }

      function dibujar() {
        lista.replaceChildren();
        // Lo más nuevo arriba.
        for (const recuerdo of [...recuerdos].reverse()) {
          const item = crear("li");
          const texto = crear("span", { textContent: recuerdo }); // textContent: lo que escribes no se ejecuta
          const olvidar = crear("button", { type: "button", textContent: "Olvidar" });
          olvidar.setAttribute("aria-label", `Olvidar: ${recuerdo}`);
          olvidar.addEventListener("click", () => {
            recuerdos = recuerdos.filter((r) => r !== recuerdo);
            guardar();
          });
          item.append(texto, olvidar);
          lista.append(item);
        }
        if (!recuerdos.length) lista.append(crear("li", { textContent: "Todavía no sé nada de ti. Cuéntamelo aquí o en Conversar." }));
        const n = recuerdos.length;
        cuenta.textContent = `Recuerdo ${n} ${n === 1 ? "cosa" : "cosas"} (como mucho ${reglas.MAXIMO}).`;
        olvidarTodo.hidden = !n;
      }

      formulario.addEventListener("submit", (e) => {
        e.preventDefault(); // sin esto, el formulario recarga la página
        const texto = campo.value.trim();
        if (!texto) return;
        if (reglas.esSecreto(texto)) {
          avisar("Eso parece una clave o una contraseña: no la guardo.");
          return;
        }
        avisar("");
        recuerdos = reglas.agregar(recuerdos, texto);
        campo.value = "";
        guardar();
        M.reaccionar("feliz");
        M.decir("¡Lo voy a recordar!");
      });

      olvidarTodo.addEventListener("click", () => {
        if (!confirm(`¿${M.nombre} olvida todo lo que sabe de ti?`)) return;
        recuerdos = [];
        guardar();
      });

      // Lo que le cuentas en Conversar: se guarda ANTES de que salga el pedido a Groq.
      M.en("conversacion:mensaje", (dato) => {
        const nuevos = reglas.extraer(dato && dato.texto);
        if (!nuevos.length) return;
        for (const r of nuevos) recuerdos = reglas.agregar(recuerdos, r);
        guardar();
      });

      dibujar();

      // Estilo propio de esta función (así no hay que tocar mascota.css).
      const estilo = document.createElement("style");
      estilo.textContent = `
        .memoria-nota { font-size: .85rem; margin: .4rem 0; }
        .memoria-aviso { color: var(--alerta); }
        .memoria-formulario { display: flex; gap: 6px; margin: 10px 0; }
        .memoria-formulario input { flex: 1; min-width: 0; font: inherit; padding: .4em .6em; border-radius: 10px; border: 2px solid var(--borde); background: transparent; color: inherit; }
        .memoria-lista { list-style: none; margin: 0 0 10px; padding: 0; display: grid; gap: 6px; max-height: 40vh; overflow: auto; }
        .memoria-lista li { display: flex; justify-content: space-between; align-items: center; gap: 8px; overflow-wrap: anywhere; }
        .memoria-lista li button { flex: none; overflow-wrap: normal; white-space: nowrap; }
      `;
      document.head.append(estilo);
    },
  });
})();
