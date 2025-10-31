/**
 * 🌐 Middleware global de CORS (Cross-Origin Resource Sharing)
 *
 * Este middleware controla qué orígenes pueden interactuar con la API,
 * qué métodos HTTP están permitidos y qué cabeceras se aceptan.
 *
 * 🔹 Por qué es necesario:
 *   - Los navegadores aplican la política Same-Origin, que bloquea
 *     peticiones AJAX a dominios distintos al del front-end.
 *   - CORS permite declarar explícitamente qué orígenes pueden acceder.
 *
 * 📌 DEFAULT_ACCEPTED_ORIGINS:
 *   - Lista de dominios que aceptamos por defecto.
 *   - Se puede sobrescribir pasando un array como argumento.
 */
const DEFAULT_ACCEPTED_ORIGINS = [
  "http://127.0.0.1:3000",
  "http://127.0.0.1:4000",
  "http://127.0.0.1:5000",
  "http://movies.com",
];

/**
 * corsMiddleware:
 * @param {string[]} acceptedOrigings - Orígenes permitidos (opcional)
 * @returns {Function} Middleware de Express
 *
 * 🔹 Funcionamiento:
 *   1️⃣ Extrae el origen de la petición desde la cabecera "Origin".
 *   2️⃣ Si el origen está en la lista de permitidos (o no hay origen):
 *       - Permite el acceso con 'Access-Control-Allow-Origin'.
 *       - Define los métodos HTTP permitidos.
 *       - Define las cabeceras permitidas.
 *   3️⃣ Para peticiones OPTIONS (preflight request):
 *       - Devuelve 200 directamente, sin pasar al siguiente middleware.
 *   4️⃣ Para el resto de peticiones, llama a next() para continuar
 *       con el flujo de Express.
 */
export function corsMiddleware(acceptedOrigings = DEFAULT_ACCEPTED_ORIGINS) {
  return (req, res, next) => {
    const origin = req.header("origin");

    if (acceptedOrigings.includes(origin) || !origin) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PATCH, PUT, DELETE, OPTIONS",
      );
      res.header("Access-Control-Allow-Headers", "Content-Type");
    }

    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }

    next();
  };
}
