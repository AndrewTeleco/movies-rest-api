/*
 * 🎬 MovieModel (File System)
 *
 * Modelo que gestiona las operaciones CRUD sobre un archivo local `movies.json`.
 * Actúa como un DAO (Data Access Object), proporcionando una interfaz unificada
 * para el acceso a datos, similar al modelo MySQL, pero con persistencia en JSON.
 *
 * 📘 Contenido:
 *   1️⃣ Introducción: patrón DAO y persistencia local
 *   2️⃣ Clase MovieModel (CRUD completo)
 *   3️⃣ Notas sobre async/await y futura transición a BBDD
 */

/* -------------------------------------------------------------------------- */
/* 🧠 1️⃣ Introducción: Patrón DAO y persistencia local                        */
/* -------------------------------------------------------------------------- */

/**
 * 🔹 Patrón DAO (Data Access Object)
 *   - Encapsula toda la lógica de acceso a datos en una única clase.
 *   - Permite cambiar la fuente de datos (JSON, BBDD, API) sin afectar
 *     controladores ni rutas.
 *
 * 🔹 Persistencia local
 *   - Los datos se leen de `movies.json` usando `readJSON`.
 *   - No se mantiene estado interno; todos los métodos son estáticos.
 *
 * 🔹 Futura transición
 *   - Los métodos son async para permitir la futura migración a una
 *     base de datos o API externa sin modificar controladores o rutas.
 */

import { randomUUID } from "node:crypto";
import { readJSON } from "../../utils.mjs";

// Lectura inicial del fichero JSON
const movies = readJSON("movies.json");

/* -------------------------------------------------------------------------- */
/* 🎞️ 2️⃣ Clase MovieModel (CRUD)                                              */
/* -------------------------------------------------------------------------- */

export class MovieModel {
  /**
   * 🔹 Obtener todas las películas
   *   - Permite filtrar por género sin modificar la firma del método.
   *   - La firma `{ genre }` facilita futuras extensiones: `{ genre, year, director, ... }`
   */
  static async getAllMovies({ genre }) {
    if (genre) {
      return movies.filter((movie) =>
        movie.genre.map((g) => g.toLowerCase()).includes(genre.toLowerCase()),
      );
    }
    return movies;
  }

  /**
   * 🔹 Obtener una película por ID
   *   - Lanza un error si no se encuentra, que se captura en el controlador
   *     para devolver un 404 al cliente.
   */
  static async getMovieById({ id }) {
    const movie = movies.find((movie) => movie.id === id);
    if (!movie) throw new Error("❌ Error Movie Not Found");
    return movie;
  }

  /**
   * 🔹 Añadir una nueva película
   *   - Genera un `id` único con `randomUUID()`
   *   - Inserta la nueva película en el array de películas
   */
  static async addMovie(movie) {
    const newMovie = {
      id: randomUUID(),
      ...movie.data,
    };
    movies.push(newMovie);

    return newMovie;
  }

  /**
   * 🔹 Borrar una película
   *   - Busca el índice de la película por su ID
   *   - Lanza error si no se encuentra
   *   - Borra la película del array
   */
  static async deleteMovie({ id }) {
    const indexMovie = movies.findIndex((movie) => movie.id === id);
    if (indexMovie === -1) throw new Error("❌ Error Movie Not Found");

    movies.splice(indexMovie, 1);
  }

  /**
   * 🔹 Actualizar una película
   *   - Mezcla los datos existentes con los nuevos (`movie.data`)
   *   - Retorna la película actualizada
   *   - Lanza error si la película no existe
   */
  static async updateMovie({ id, movie }) {
    const indexMovie = movies.findIndex((movie) => movie.id === id);
    if (indexMovie === -1) throw new Error("❌ Error Movie Not Found");

    const updatedMovie = { ...movies[indexMovie], ...movie.data };
    movies[indexMovie] = updatedMovie;

    return updatedMovie;
  }
}

/* -------------------------------------------------------------------------- */
/* 📚 3️⃣ Notas técnicas                                                       */
/* -------------------------------------------------------------------------- */

/**
 * 💡 Todos los métodos son `async` aunque operen sobre un array local:
 *   - Mantiene la consistencia con el modelo MySQL.
 *   - Permite migrar fácilmente a una BBDD o API externa sin cambiar rutas o controladores.
 *
 * 💡 Estilo consistente con MVC:
 *   - MovieModel se encarga solo del acceso a datos.
 *   - MovieController aplica la lógica de negocio y validaciones.
 *   - Las rutas solo delegan peticiones al controlador.
 */
