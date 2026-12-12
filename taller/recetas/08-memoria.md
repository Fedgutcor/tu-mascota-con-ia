# Receta 8 · Memoria

**Qué logras:** tu mascota recuerda lo que le cuentas (tu nombre, tu proyecto, tus gustos y tus pendientes) y lo usa al conversar.
**Dificultad:** difícil · **Tiempo:** 30 minutos

## Funciona en

Todos los navegadores. Usa `localStorage`, la memoria del navegador: lo que recuerda queda
**sólo en ese navegador**. En una ventana privada se borra al cerrarla.

Con **Conversar** (bloque 8) aprende sola de lo que le escribes. Sin Conversar (por ejemplo,
si eres menor de 18) también sirve: le cuentas cosas desde su panel.

Lo nuevo de esta receta:

- **Dos funciones que se hablan sin tocarse.** Conversar ya avisa cada mensaje con el evento
  `conversacion:mensaje` y, antes de mandarle el pedido a Groq, lee la lista `recuerdos`.
  Tu función no cambia `conversar.js`: escucha el aviso y llena la lista.
- **Lo que NO guarda importa tanto como lo que guarda.** Una memoria que guarda tu
  contraseña es peor que no tener memoria.

## Antes de empezar

Guarda un punto de rescate: copia la carpeta de tu mascota entera y ponle un número
(`mascota-copia-1`, `-2`...). Si tu app de IA usa Git, pídele que guarde un punto.

## Pídeselo a tu IA

```text
Lee AGENTS.md. Quiero que mi mascota tenga memoria: que recuerde lo que le cuento.
- Crea funciones/memoria.js con Mascota.agregarFuncion y sus reglas aparte (regla 12),
  con su prueba en pruebas/memoria.prueba.js.
- Los recuerdos son una lista de textos cortos: Mascota.guardar("recuerdos", lista).
  Conversar ya la lee y se la manda a Groq: no cambies funciones/conversar.js.
- Reglas, sin pantalla:
  - extraer(texto): de cada frase que no sea pregunta saca como mucho un recuerdo:
    "me llamo Ana" da "Se llama Ana"; "estoy trabajando en X", "Proyecto: X";
    "no me gusta X", "No le gusta: X"; "me gusta X", "Le gusta: X";
    "tengo que X", "Pendiente: X"; "recuerda que X", "X" con mayúscula.
  - agregar(lista, texto): devuelve una lista nueva con el texto al final, sin repetidos
    aunque cambien las mayúsculas, las tildes o los espacios, y con 50 recuerdos como
    mucho (olvida primero los más viejos).
  - Nunca guarda algo que parezca una clave o una contraseña (gsk_, contraseña, clave,
    password, token, pin, tarjeta, cédula).
- Escucha el evento "conversacion:mensaje" (trae { texto }) y guarda lo que encuentre
  extraer.
- Un botón "🧠 Memoria" abre un panel con un campo para agregar un recuerdo a mano, la
  lista (cada recuerdo con un botón Olvidar) y un botón "Olvidar todo" que pregunta antes.
  Si escribo una contraseña en el campo, que me avise que no la guarda.
- Agrega <script src="funciones/memoria.js"></script> en index.html, después de las
  otras funciones, y la función y su prueba en pruebas.html. No cambies personaje/ ni
  mascota/.
Al terminar, dime qué archivos cambiaste y cómo pruebo que funciona.
```

## Cómo sabes que funciona

- [ ] Aparece **🧠 Memoria** y su panel dice que todavía no sabe nada de ti.
- [ ] Escribes «Me encanta el ajedrez» en el panel, lo guardas y aparece en la lista.
- [ ] Lo escribes otra vez, sin la tilde o con otras mayúsculas: no se repite.
- [ ] Escribes «mi contraseña es gato123»: te avisa y no la guarda.
- [ ] Recargas la página y los recuerdos siguen ahí.
- [ ] **Olvidar** borra uno; **Olvidar todo** pregunta antes y los borra todos.
- [ ] Abres `pruebas.html`: todo verde, y `memoria.prueba.js` aparece en la lista.
- [ ] Si tienes Conversar: le escribes «Me llamo Ana. Estoy trabajando en una maqueta.» y
      los dos recuerdos aparecen en el panel. Pulsas **Borrar conversación**, le preguntas
      «¿en qué estoy trabajando?» y lo sabe.

## Si se rompe

- Vuelve a tu última copia de la carpeta (con Git, descarta los cambios y borra a mano los
  archivos nuevos).
- Solución de referencia: `taller/soluciones/memoria.js`, con su prueba
  `taller/soluciones/memoria.prueba.js`.
- ¿Guarda algo raro o se le escapa algo? La regla está en `extraer`. Escribe esa frase como
  prueba primero (roja) y después pide el arreglo: así no vuelve a pasar.

## Para ir más allá

- Que un gusto nuevo reemplace al contrario: si dices «no me gusta el café», que olvide
  «Le gusta: el café».
- Corregir un recuerdo sin olvidarlo y volverlo a escribir.
- Que a veces, al tocarla, te diga algo que recuerda.
- Con **💾 Respaldo** te llevas su memoria a otro navegador o a la mascota de escritorio.
