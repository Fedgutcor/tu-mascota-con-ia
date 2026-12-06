/*
 * Notas rápidas: guarda ideas en el navegador y las conserva al recargar.
 * El contenido escrito por la persona siempre se inserta con textContent.
 */
Mascota.agregarFuncion({
  nombre: "notas",
  iniciar(M) {
    let notasGuardadas = M.leer("notas", []);
    let notas = Array.isArray(notasGuardadas)
      ? notasGuardadas.filter((nota) => nota && typeof nota.texto === "string")
      : [];

    const panel = M.panel("Notas rápidas");
    const boton = M.boton({
      etiqueta: "📝 Notas",
      titulo: "Guardar y consultar tus notas",
      alPulsar: () => {
        panel.alternar();
        if (!panel.elemento.hidden) campo.focus();
      },
    });

    const estilo = document.createElement("style");
    estilo.textContent = `
      .notas-ayuda { margin: 0 0 12px; color: var(--texto-suave, #667085); font-size: .92rem; }
      .notas-formulario { display: flex; gap: 8px; margin-bottom: 16px; }
      .notas-campo { flex: 1; min-width: 0; padding: 10px 12px; border: 1px solid var(--borde, #cbd5e1); border-radius: 10px; background: var(--fondo, #fff); color: var(--texto, #17202a); font: inherit; }
      .notas-guardar, .notas-borrar { padding: 9px 12px; border: 0; border-radius: 10px; cursor: pointer; font: inherit; }
      .notas-guardar { background: var(--acento, #347a45); color: white; }
      .notas-lista { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
      .notas-item { display: flex; align-items: start; gap: 10px; padding: 10px 12px; border: 1px solid var(--borde, #d7ded8); border-radius: 10px; }
      .notas-texto { flex: 1; min-width: 0; margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
      .notas-borrar { flex: 0 0 auto; background: transparent; color: var(--texto, #17202a); }
      .notas-vacio { margin: 8px 0; color: var(--texto-suave, #667085); }
      @media (max-width: 420px) { .notas-formulario { flex-direction: column; } }
    `;
    document.head.append(estilo);

    const ayuda = document.createElement("p");
    ayuda.className = "notas-ayuda";
    ayuda.textContent = "Guarda ideas cortas. Se quedan en este navegador.";

    const formulario = document.createElement("form");
    formulario.className = "notas-formulario";

    const campo = document.createElement("input");
    campo.className = "notas-campo";
    campo.type = "text";
    campo.maxLength = 280;
    campo.placeholder = "Escribe una nota...";
    campo.autocomplete = "off";
    campo.required = true;
    campo.setAttribute("aria-label", "Escribe una nota");

    const guardar = document.createElement("button");
    guardar.className = "notas-guardar";
    guardar.type = "submit";
    guardar.textContent = "Guardar";

    formulario.append(campo, guardar);

    const lista = document.createElement("ul");
    lista.className = "notas-lista";
    lista.setAttribute("aria-label", "Tus notas");

    panel.cuerpo.replaceChildren(ayuda, formulario, lista);

    function persistir() {
      M.guardar("notas", notas);
    }

    function pintarNotas() {
      lista.replaceChildren();
      if (notas.length === 0) {
        const vacio = document.createElement("li");
        vacio.className = "notas-vacio";
        vacio.textContent = "Todavía no hay notas. Escribe la primera.";
        lista.append(vacio);
        return;
      }

      notas.forEach((nota, indice) => {
        const item = document.createElement("li");
        item.className = "notas-item";

        const texto = document.createElement("p");
        texto.className = "notas-texto";
        texto.textContent = nota.texto;

        const borrar = document.createElement("button");
        borrar.className = "notas-borrar";
        borrar.type = "button";
        borrar.textContent = "Borrar";
        borrar.setAttribute("aria-label", `Borrar nota: ${nota.texto}`);
        borrar.addEventListener("click", () => {
          notas.splice(indice, 1);
          persistir();
          pintarNotas();
        });

        item.append(texto, borrar);
        lista.append(item);
      });
    }

    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const texto = campo.value.trim();
      if (!texto) {
        campo.focus();
        return;
      }

      notas.unshift({ texto, creada: Date.now() });
      persistir();
      pintarNotas();
      campo.value = "";
      campo.focus();
      M.reaccionar("feliz");
      M.decir("¡Nota guardada!");
    });

    pintarNotas();
  },
});
