// Pruebas de funciones/respaldo.js: el archivo que guarda tu mascota y sus datos.
// Todo va dentro de cada prueba(...): nada suelto, para no chocar con otros archivos.

prueba("respaldo: lleva tu mascota montada y tus datos, con su fecha", () => {
  const { armar } = reglasDe("respaldo");
  const r = armar({ "personaje-montado": '{"nombre":"Ana"}', notas: '[{"texto":"comprar pan"}]' }, new Date("2026-12-12T10:00:00Z"));
  igual(r.formato, "tu-mascota-respaldo");
  igual(r.version, 1);
  igual(r.fecha, "2026-12-12T10:00:00.000Z");
  igual(r.datos, { "personaje-montado": '{"nombre":"Ana"}', notas: '[{"texto":"comprar pan"}]' });
});

prueba("respaldo: nunca lleva tu clave de Groq, ni aunque la hayas pegado en una nota", () => {
  const { armar } = reglasDe("respaldo");
  const clave = "gsk_" + "a1B2c3D4e5".repeat(5);
  const r = armar({ "clave-groq": JSON.stringify(clave), notas: JSON.stringify([{ texto: `mi clave es ${clave}` }]) }, new Date());
  verdadero(!("clave-groq" in r.datos), "el respaldo trae la clave guardada");
  verdadero(!JSON.stringify(r).includes(clave), "la clave quedó dentro de una nota");
  verdadero(JSON.parse(r.datos.notas)[0].texto.startsWith("mi clave es "), "se perdió el resto de la nota");
});

prueba("respaldo: lo que descarga se vuelve a cargar igual", () => {
  const { armar, leer } = reglasDe("respaldo");
  const datos = { notas: '["uno","dos"]', recuerdos: '["Se llama Ana"]', silencio: "true" };
  const r = leer(JSON.stringify(armar(datos, new Date())));
  igual(r.ok, true);
  igual(r.datos, datos);
});

prueba("respaldo: un archivo que no es un respaldo se rechaza con un mensaje", () => {
  const { leer } = reglasDe("respaldo");
  for (const texto of ["hola", "[]", '{"formato":"otro","version":1,"datos":{}}', '{"formato":"tu-mascota-respaldo","version":1}']) {
    const r = leer(texto);
    igual(r.ok, false);
    verdadero(r.mensaje.length > 0, `sin mensaje para: ${texto}`);
  }
});

prueba("respaldo: uno de una versión más nueva lo dice", () => {
  const { leer } = reglasDe("respaldo");
  const r = leer('{"formato":"tu-mascota-respaldo","version":2,"datos":{}}');
  igual(r.ok, false);
  verdadero(/más nueva/.test(r.mensaje), r.mensaje);
});

prueba("respaldo: no carga datos con nombres raros ni valores dañados", () => {
  const { leer } = reglasDe("respaldo");
  igual(leer('{"formato":"tu-mascota-respaldo","version":1,"datos":{"../otra":"1"}}').ok, false);
  igual(leer('{"formato":"tu-mascota-respaldo","version":1,"datos":{"notas":"[sin cerrar"}}').ok, false);
  igual(leer('{"formato":"tu-mascota-respaldo","version":1,"datos":{"notas":5}}').ok, false);
});

prueba("respaldo: aunque el archivo traiga una clave, no la carga", () => {
  const { leer } = reglasDe("respaldo");
  const r = leer('{"formato":"tu-mascota-respaldo","version":1,"datos":{"clave-groq":"\\"gsk_x\\"","notas":"[]"}}');
  igual(r.ok, true);
  igual(r.datos, { notas: "[]" });
});

prueba("respaldo: un personaje dañado no se carga", () => {
  const { leer } = reglasDe("respaldo");
  const r = leer(JSON.stringify({ formato: "tu-mascota-respaldo", version: 1, datos: { "personaje-montado": '{"nombre":""}' } }));
  igual(r.ok, false);
  verdadero(/personaje/i.test(r.mensaje), r.mensaje);
});

prueba("respaldo: un personaje sano sí se carga", () => {
  const { leer } = reglasDe("respaldo");
  const frases = {};
  for (const c of ["saludo", "toque", "ocio", "dormir", "despertar", "pomodoroInicio", "pomodoroFin"]) frases[c] = ["¡Hola!"];
  const personaje = { nombre: "Ana", frases, dibujo: { imagenes: { normal: "data:image/png;base64,AAAA" } } };
  const r = leer(JSON.stringify({ formato: "tu-mascota-respaldo", version: 1, datos: { "personaje-montado": JSON.stringify(personaje) } }));
  igual(r.ok, true, r.mensaje);
});

prueba("respaldo: el nombre del archivo lleva el nombre de la mascota y la fecha, sin caracteres raros", () => {
  const { nombreArchivo } = reglasDe("respaldo");
  igual(nombreArchivo("Brote", new Date("2026-12-12T10:00:00Z")), "mascota-brote-2026-12-12.json");
  igual(nombreArchivo("Ñoño / Él?", new Date("2026-12-12T10:00:00Z")), "mascota-nono-el-2026-12-12.json");
  igual(nombreArchivo("", new Date("2026-12-12T10:00:00Z")), "mascota-2026-12-12.json");
});
