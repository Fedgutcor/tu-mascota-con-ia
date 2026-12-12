/*
 * El "service worker" de la app instalada: guarda una copia de cada archivo de la
 * mascota para que abra aunque no haya internet.
 *
 * Siempre pide primero la versión nueva a internet y sólo usa la copia si no hay
 * conexión: así, cuando cambias un archivo y lo publicas, la app lo ve.
 * Lo registra funciones/instalar.js, y sólo en la página publicada (https).
 * Las APIs de otros sitios (Groq, Open-Meteo) no pasan por aquí.
 */
const COPIAS = "mascota-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const pedido = e.request;
  if (pedido.method !== "GET" || new URL(pedido.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(pedido)
      .then((respuesta) => {
        if (respuesta.ok) {
          const copia = respuesta.clone();
          e.waitUntil(caches.open(COPIAS).then((c) => c.put(pedido, copia)));
        }
        return respuesta;
      })
      .catch(() => caches.match(pedido, { ignoreSearch: true }).then((r) => r || Response.error()))
  );
});
