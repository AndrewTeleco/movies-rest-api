// test/movieController.test.mjs
/*
 * 🔹 Tests de integración para MovieController
 *    usando Supertest + Node.js (ES Modules)
 *
 * - Se pueden cambiar los modelos entre local y MySQL.
 * - Ejecutar con: npm run test:controller
 */

import request from "supertest";
import { createApp } from "../app.mjs";

// -----------------------
// 1️⃣ Selecciona el modelo
// -----------------------

// Para modelo local (JSON)
// import { MovieModel as LocalMovieModel } from "../models/local-file-system/movies.mjs";

// Para modelo MySQL
import { MovieModel as MySQLMovieModel } from "../models/mySQL/movies.mjs";

// -----------------------
// 2️⃣ Inicializa la app
// -----------------------
const app = createApp({ movieModel: MySQLMovieModel }); // <-- Cambiar a LocalMovieModel si se desea

// -----------------------
// 3️⃣ Arrancar servidor en puerto random para test
// -----------------------
const server = app.listen(0); // 0 -> puerto aleatorio libre
const api = request(server); // Pasar la instancia del servidor a Supertest

// -----------------------
// 4️⃣ Datos de prueba
// -----------------------
const testMovie = {
  title: "Test Movie",
  year: 2025,
  director: "Andrés",
  duration: 120,
  poster: "https://example.com/poster.jpg",
  genre: ["Action", "Comedy"],
  rate: 8,
};

let createdMovieId;

// -----------------------
// 5️⃣ Función de tests secuenciales
// -----------------------
(async () => {
  try {
    // GET /movies
    const resGetAll = await api.get("/movies");
    console.log("GET /movies status:", resGetAll.status);
    console.log("Películas disponibles:", resGetAll.body.length);

    // POST /movies
    const resPost = await api
      .post("/movies")
      .send(testMovie)
      .set("Accept", "application/json");
    console.log("POST /movies status:", resPost.status);
    createdMovieId = resPost.body.id;
    console.log("ID de película creada:", createdMovieId);

    // GET /movies/:id
    const resGetById = await api.get(`/movies/${createdMovieId}`);
    console.log("GET /movies/:id status:", resGetById.status);
    console.log("Título recuperado:", resGetById.body[0]?.title);

    // PATCH /movies/:id
    const updatedFields = { title: "Updated Test Movie", rate: 9 };
    const resPatch = await api
      .patch(`/movies/${createdMovieId}`)
      .send(updatedFields);
    console.log("PATCH /movies/:id status:", resPatch.status);
    console.log("Título actualizado:", resPatch.body.title);

    // DELETE /movies/:id
    const resDelete = await api.delete(`/movies/${createdMovieId}`);
    console.log("DELETE /movies/:id status:", resDelete.status);

    // GET /movies/:id después de borrar
    const resGetDeleted = await api.get(`/movies/${createdMovieId}`);
    console.log("GET /movies/:id tras borrar status:", resGetDeleted.status);
    console.log("Respuesta:", resGetDeleted.body);
  } catch (error) {
    console.error("❌ Error en tests:", error);
  } finally {
    server.close(() => {
      console.log("Servidor cerrado, tests finalizados ✅");
      process.exit(0); // Forzar salida limpia
    });
  }
})();

// Output:

// GET /movies status: 200
// Películas disponibles: 17
// POST /movies status: 201
// ID de película creada: c6762bbb-b656-11f0-b4b4-a029197b9d37
// GET /movies/:id status: 200
// Título recuperado: Test Movie
// PATCH /movies/:id status: 200
// Título actualizado: Updated Test Movie
// DELETE /movies/:id status: 200
// GET /movies/:id tras borrar status: 200
// Respuesta: null
// Servidor cerrado, tests finalizados ✅
