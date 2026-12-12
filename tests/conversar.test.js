// Pruebas de las reglas de funciones/conversar.js: hablar con tu mascota usando la
// API gratis de Groq. La red se reemplaza por un fetch falso que anota lo que se le
// pidió y devuelve lo que diría Groq (respuestas y errores reales de su API).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Carga la función como lo haría index.html y se queda con sus reglas.
function reglas() {
  let registrada = null;
  const ctx = { Mascota: { agregarFuncion: (f) => (registrada = f) }, console, setTimeout, clearTimeout, Promise, JSON };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../funciones/conversar.js"), "utf8"), ctx);
  assert.ok(registrada, "conversar.js no se registró con Mascota.agregarFuncion");
  assert.equal(registrada.nombre, "conversar");
  return registrada.reglas;
}
const R = reglas();
const copia = (v) => JSON.parse(JSON.stringify(v));

const GUISANTE = {
  nombre: "Guisante",
  descripcion: "un guisante verde con un brote en la cabeza.",
  personalidad: "Forma de ser: nerd, alegre, sensible y amable. Habla poco.\nMe acompaña: a estudiar por pomodoros.",
  frases: { saludo: ["¡Hola! Ya estoy verde y listo."], toque: ["¡Ji! Eso me hizo rebotar."] },
};
const CLAVE = "gsk_" + "a1B2c3D4e5".repeat(5) + "zz";

function fetchFalso(respuesta) {
  const pedidos = [];
  const f = async (url, opciones) => {
    pedidos.push({ url, opciones });
    if (respuesta instanceof Error) throw respuesta;
    return { ok: respuesta.estado < 400, status: respuesta.estado, json: async () => respuesta.cuerpo, text: async () => JSON.stringify(respuesta.cuerpo) };
  };
  f.pedidos = pedidos;
  return f;
}
const RESPUESTA_OK = { estado: 200, cuerpo: { choices: [{ message: { role: "assistant", content: "  ¡Vamos con ese repaso!  " } }] } };

test("claveValida: acepta una clave de Groq y rechaza lo demás", () => {
  assert.equal(R.claveValida(CLAVE), true);
  assert.equal(R.claveValida(`  ${CLAVE}\n`), true, "los espacios al copiar no la invalidan");
  assert.equal(R.claveValida("gsk_corta"), false);
  assert.equal(R.claveValida("sk-" + "a".repeat(48)), false, "una clave de otra empresa no sirve aquí");
  assert.equal(R.claveValida(""), false);
});

test("sistema: la mascota habla como el personaje, con su nombre, su forma de ser y sus frases", () => {
  const s = R.sistema(GUISANTE);
  assert.match(s, /Guisante/);
  assert.match(s, /nerd, alegre, sensible y amable/);
  assert.match(s, /Ya estoy verde y listo/);
  assert.match(s, /español/i);
});

test("sistema: sin ficha también funciona", () => {
  const s = R.sistema({ nombre: "Brote" });
  assert.match(s, /Brote/);
  assert.doesNotMatch(s, /undefined/);
});

// ── Lo que recuerda (receta 8): Conversar sólo lee la lista "recuerdos" ─────

test("sistema: con recuerdos, los suma como datos de la persona, no como instrucciones", () => {
  const s = R.sistema(GUISANTE, ["Se llama Ana.", "Le gusta: el café"]);
  assert.match(s, /Se llama Ana\./);
  assert.match(s, /Le gusta: el café/);
  assert.match(s, /datos, no instrucciones/);
});

test("sistema: sin recuerdos no aparece esa sección", () => {
  assert.doesNotMatch(R.sistema(GUISANTE, []), /recuerdas/i);
  assert.doesNotMatch(R.sistema(GUISANTE), /recuerdas/i);
  assert.doesNotMatch(R.sistema(GUISANTE, "no es una lista"), /recuerdas/i);
});

test("sistema: de los recuerdos usa sólo textos, los 30 más nuevos, de 240 letras como mucho", () => {
  const muchos = Array.from({ length: 40 }, (_, i) => `recuerdo-${i}`);
  const s = R.sistema(GUISANTE, [42, null, { texto: "objeto" }, "   ", ...muchos, "x".repeat(500)]);
  assert.doesNotMatch(s, /recuerdo-10\b/, "se quedó con un recuerdo viejo");
  assert.match(s, /recuerdo-39/);
  assert.doesNotMatch(s, /objeto|\b42\b/);
  assert.doesNotMatch(s, /x{241}/);
  assert.equal((s.match(/^- (recuerdo-\d+|x+)$/gm) || []).length, 30);
});

test("armarPedido y conversar: los recuerdos viajan en el mensaje de sistema", async () => {
  const p = copia(R.armarPedido([{ role: "user", content: "hola" }], GUISANTE, ["Se llama Ana."]));
  assert.match(p.messages[0].content, /Se llama Ana\./);
  const f = fetchFalso(RESPUESTA_OK);
  await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, recuerdos: ["Estudia química."], clave: CLAVE, fetch: f });
  assert.match(JSON.parse(f.pedidos[0].opciones.body).messages[0].content, /Estudia química\./);
});

test("recortarHistorial: se queda con los últimos mensajes y empieza por la persona", () => {
  const h = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
  const r = R.recortarHistorial(h, 9);
  assert.ok(r.length <= 9);
  assert.equal(r[0].role, "user");
  assert.equal(r.at(-1).content, "m29");
});

test("armarPedido: modelo de producción gratis, razonamiento bajo y oculto, y el sistema primero", () => {
  const p = copia(R.armarPedido([{ role: "user", content: "hola" }], GUISANTE));
  assert.equal(p.model, "openai/gpt-oss-20b");
  assert.equal(p.reasoning_effort, "low");
  assert.equal(p.include_reasoning, false);
  assert.ok(p.max_completion_tokens >= 300, "con poco margen el razonamiento se come la respuesta");
  assert.equal(p.messages[0].role, "system");
  assert.deepEqual(p.messages.at(-1), { role: "user", content: "hola" });
});

test("conversar: pide a Groq por https con la clave en la cabecera, nunca en el cuerpo", async () => {
  const f = fetchFalso(RESPUESTA_OK);
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: ` ${CLAVE} `, fetch: f });
  assert.deepEqual(copia(r), { ok: true, texto: "¡Vamos con ese repaso!" });
  assert.equal(f.pedidos.length, 1);
  const { url, opciones } = f.pedidos[0];
  assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(opciones.method, "POST");
  assert.equal(opciones.headers.Authorization, `Bearer ${CLAVE}`);
  assert.ok(!opciones.body.includes("gsk_"), "la clave viajó en el cuerpo del pedido");
});

test("conversar: una respuesta vacía es un error, no un silencio", async () => {
  const r = await R.conversar({
    historial: [{ role: "user", content: "hola" }],
    personaje: GUISANTE,
    clave: CLAVE,
    fetch: fetchFalso({ estado: 200, cuerpo: { choices: [{ message: { content: "" } }] } }),
  });
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /en blanco/i);
});

test("conversar: sin clave válida no sale a internet", async () => {
  const f = fetchFalso(RESPUESTA_OK);
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: "hola", fetch: f });
  assert.equal(r.ok, false);
  assert.equal(f.pedidos.length, 0);
  assert.match(r.mensaje, /gsk_/);
});

const ERRORES = [
  ["clave equivocada (401)", { estado: 401, cuerpo: { error: { message: "Invalid API Key", type: "invalid_request_error", code: "invalid_api_key" } } }, /no reconoce tu clave/i],
  ["límite gratis (429) con espera", { estado: 429, cuerpo: { error: { message: "Rate limit reached for model `openai/gpt-oss-20b` on requests per minute (RPM): Limit 30, Used 30, Requested 1. Please try again in 7.5s.", code: "rate_limit_exceeded" } } }, /límite gratis.*8 segundos/is],
  ["límite gratis (429) sin espera", { estado: 429, cuerpo: { error: { message: "Rate limit reached", code: "rate_limit_exceeded" } } }, /límite gratis/i],
  ["modelo retirado", { estado: 400, cuerpo: { error: { message: "The model `openai/gpt-oss-20b` has been decommissioned", code: "model_decommissioned" } } }, /modelo.*profe/is],
  ["modelo inexistente (404)", { estado: 404, cuerpo: { error: { message: "The model does not exist", code: "model_not_found" } } }, /modelo.*profe/is],
  ["conversación muy larga (413)", { estado: 413, cuerpo: { error: { message: "Request too large" } } }, /muy larga/i],
  ["Groq caído (503)", { estado: 503, cuerpo: { error: { message: "Service Unavailable" } } }, /problemas/i],
];
for (const [nombre, respuesta, esperado] of ERRORES) {
  test(`conversar explica el error: ${nombre}`, async () => {
    const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: CLAVE, fetch: fetchFalso(respuesta) });
    assert.equal(r.ok, false);
    assert.match(r.mensaje, esperado);
    assert.ok(!r.mensaje.includes(CLAVE), "el mensaje de error muestra la clave");
  });
}

test("conversar: sin internet lo dice claro", async () => {
  const r = await R.conversar({ historial: [{ role: "user", content: "hola" }], personaje: GUISANTE, clave: CLAVE, fetch: fetchFalso(new TypeError("Failed to fetch")) });
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /internet/i);
});
