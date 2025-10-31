// ____________________________ SERVER (MySQL) ____________________________
// Punto de entrada principal del servidor conectado a la base de datos MySQL.
// Aquí se instancia la aplicación Express mediante createApp(), se inyecta
// el modelo correspondiente (MySQL en este caso) y se levanta el servidor.

import { createApp } from "./app.mjs";
import { MovieModel } from "./models/mySQL/movies.mjs";

// _______________ CREACIÓN DE LA APP (Inyección de dependencias) _______________
//
// - Inyectamos el modelo de datos en la aplicación desde el nivel más externo.
// - Esto permite cambiar la fuente de datos (MySQL, local JSON, Mongo, etc.)
//   sin modificar el router ni el controlador.
// - Gracias a esta inyección, mantenemos el código completamente desacoplado
//   y testable.
//
// 💡 Ejemplo: podrías tener otro servidor `server-local.mjs` que inyecte
//   un modelo que lea desde un archivo local, sin tocar el resto de la app.

const app = createApp({ movieModel: MovieModel });

// ____________________________ LEVANTAR SERVIDOR ____________________________
//
// Aquí se inicia el servidor HTTP de Express. La aplicación ya viene
// configurada (middlewares, rutas, controladores) desde createApp().
//
// El puerto se puede definir por variable de entorno (PORT) o usa 1234 por defecto.

const port = process.env.PORT ?? 1234;
app.listen(port, () => {
  console.log(`✅ Servidor escuchando en http://127.0.0.1:${port}`);
});

// ____________________________ NOTA TÉCNICA ____________________________
//
// 🧩 PATRÓN: Inyección de dependencias
// ------------------------------------
// Es un patrón de diseño que mejora la modularidad y la mantenibilidad.
//
// 🔸 En lugar de que las clases creen sus propias dependencias internas,
//     las reciben “inyectadas” desde el exterior.
//
// 🔸 En este proyecto, los controladores no importan directamente el modelo,
//     sino que lo reciben desde app.js. Así, podemos intercambiar modelos sin
//     tocar la lógica de negocio.
//
// 🔸 Beneficios clave:
//     - Menor acoplamiento entre capas (Controller ↔ Model)
//     - Mayor reutilización del código
//     - Facilita el testeo (puedes inyectar mocks o modelos falsos)
//     - Escalabilidad: fácil de cambiar de base de datos sin romper nada
