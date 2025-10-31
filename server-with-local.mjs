// ____________________________ SERVER (Local) ____________________________
// Punto de entrada principal del servidor en modo local (sin base de datos).
// Aquí se instancia la aplicación Express mediante createApp(), se inyecta
// el modelo que lee desde el sistema de archivos y se levanta el servidor.

import { createApp } from "./app.mjs";
import { MovieModel } from "./models/local-file-system/movies.mjs";

// _______________ CREACIÓN DE LA APP (Inyección de dependencias) _______________
//
// - En este caso, inyectamos un modelo que obtiene los datos desde un fichero local.
// - Gracias a la inyección de dependencias, el resto de la aplicación (rutas,
//   controladores y middlewares) funciona exactamente igual que con MySQL.
// - Esto demuestra la independencia total entre la capa de datos y la capa lógica.
//
// 💡 Puedes alternar fácilmente entre este servidor y el de MySQL
//   sin cambiar nada más que la línea del import.

const app = createApp({ movieModel: MovieModel });

// ____________________________ LEVANTAR SERVIDOR ____________________________
//
// La aplicación Express ya está completamente configurada en createApp().
// Solo necesitamos escuchar en el puerto especificado (por variable de entorno
// o por defecto en 1234).

const port = process.env.PORT ?? 1234;
app.listen(port, () => {
  console.log(`✅ Servidor local escuchando en http://127.0.0.1:${port}`);
});

// ____________________________ NOTA TÉCNICA ____________________________
//
// 🧩 PATRÓN: Inyección de dependencias
// ------------------------------------
// Este diseño te permite tener múltiples implementaciones del mismo modelo
// (por ejemplo, MovieModel para MySQL o para el sistema de archivos local)
// sin tener que modificar controladores, rutas ni middlewares.
//
// 🔸 Beneficios:
//     - Código desacoplado y fácilmente extensible
//     - Ideal para pruebas locales o entornos sin BBDD
//     - Perfecto para test unitarios con mocks o ficheros JSON
//
// En resumen:
//   • server-with-mysql.mjs → producción o entornos con base de datos real
//   • server-local.mjs → desarrollo, test o modo sin conexión
