// Prueba de la receta 8: qué recuerda tu mascota de lo que le cuentas, y qué NO.
// Todo va dentro de cada prueba(...): nada suelto, para no chocar con otros archivos.

prueba("memoria: aprende tu nombre, tu proyecto, tus gustos y tus pendientes", () => {
  const { extraer } = reglasDe("memoria");
  igual(extraer("Me llamo Ana."), ["Se llama Ana"]);
  igual(extraer("Estoy trabajando en una app de tareas"), ["Proyecto: una app de tareas"]);
  igual(extraer("Me gusta el ajedrez"), ["Le gusta: el ajedrez"]);
  igual(extraer("Tengo que estudiar química"), ["Pendiente: estudiar química"]);
});

prueba("memoria: «no me gusta» no se guarda al revés", () => {
  const { extraer } = reglasDe("memoria");
  igual(extraer("No me gusta madrugar"), ["No le gusta: madrugar"]);
});

prueba("memoria: «recuerda que…» guarda lo que sigue, tal cual", () => {
  const { extraer } = reglasDe("memoria");
  igual(extraer("Recuerda que mañana es el cumpleaños de mi mamá"), ["Mañana es el cumpleaños de mi mamá"]);
});

prueba("memoria: una frase por recuerdo, y las preguntas no cuentan", () => {
  const { extraer } = reglasDe("memoria");
  igual(extraer("Hola. Me llamo Ana. ¿Te gusta el café? Tengo que entregar el informe."), ["Se llama Ana", "Pendiente: entregar el informe"]);
  igual(extraer("hola, ¿cómo estás?"), []);
});

prueba("memoria: nunca guarda claves ni contraseñas", () => {
  const { extraer, agregar } = reglasDe("memoria");
  igual(extraer("Recuerda que mi contraseña es gato123"), []);
  igual(extraer("Recuerda que mi clave es gsk_abcdefghijklmnopqrstuvwx"), []);
  igual(extraer("Recuerda que el pin de mi tarjeta es 4321"), []);
  igual(agregar([], "Mi password es 1234"), []);
});

prueba("memoria: no repite lo que ya sabe, aunque cambien las mayúsculas o las tildes", () => {
  const { agregar } = reglasDe("memoria");
  const una = agregar([], "Le gusta: el café");
  igual(agregar(una, "le gusta: el cafe").length, 1);
  igual(agregar(una, "  Le gusta:   el café ").length, 1);
});

prueba("memoria: lo repetido pasa al final, como lo más nuevo", () => {
  const { agregar } = reglasDe("memoria");
  igual(agregar(["Se llama Ana", "Le gusta: el café"], "se llama ana"), ["Le gusta: el café", "se llama ana"]);
});

prueba("memoria: guarda como mucho 50 recuerdos y olvida primero los más viejos", () => {
  const { agregar, MAXIMO } = reglasDe("memoria");
  igual(MAXIMO, 50);
  let lista = [];
  for (let i = 1; i <= 55; i++) lista = agregar(lista, `recuerdo ${i}`);
  igual(lista.length, 50);
  igual(lista[0], "recuerdo 6");
  igual(lista[49], "recuerdo 55");
});

prueba("memoria: agregar no cambia la lista que recibe", () => {
  const { agregar } = reglasDe("memoria");
  const antes = ["Se llama Ana"];
  agregar(antes, "Le gusta: el café");
  igual(antes, ["Se llama Ana"]);
});
