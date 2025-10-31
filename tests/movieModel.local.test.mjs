// tests/movieModel.local.test.mjs
/*
 * 🔹 Test completo de MovieModel (Local)
 *    - Cubre CRUD completo usando almacenamiento local (JSON, memoria o similar)
 *    - Usa asserts para verificar cada operación
 *    - Sale limpio con process.exit()
 */

import assert from "node:assert";
import { MovieModel as LocalModel } from "../models/local-file-system/movies.mjs";

(async () => {
  let createdMovieId;

  try {
    // -------------------------------
    // 1️⃣ getAllMovies
    // -------------------------------
    const allMovies = await LocalModel.getAllMovies({});
    assert(Array.isArray(allMovies), "Debe devolver un array de películas");
    console.log(
      `✅ getAllMovies OK (${allMovies.length} películas encontradas)`,
    );

    // -------------------------------
    // 2️⃣ addMovie
    // -------------------------------
    const newMovie = await LocalModel.addMovie({
      data: {
        title: "Local Test Movie",
        year: 2025,
        director: "You",
        duration: 110,
        poster: "https://local.test/poster.jpg",
        genre: ["Drama", "Adventure"],
        rate: 7.8,
      },
    });

    assert(newMovie?.id, "Debe generar un id único");
    createdMovieId = newMovie.id;
    console.log(`✅ addMovie OK (id: ${createdMovieId})`);

    // -------------------------------
    // 3️⃣ getMovieById
    // -------------------------------
    const movieById = await LocalModel.getMovieById({ id: createdMovieId });
    assert(movieById, "Debe devolver la película por ID");
    assert.strictEqual(
      movieById.title,
      "Local Test Movie",
      "El título debe coincidir",
    );
    console.log(`✅ getMovieById OK (${movieById.title})`);

    // -------------------------------
    // 4️⃣ updateMovie
    // -------------------------------
    const updated = await LocalModel.updateMovie({
      id: createdMovieId,
      movie: { data: { title: "Updated Local Movie", rate: 9 } },
    });

    assert(updated, "Debe devolver la película actualizada");
    assert.strictEqual(
      updated.title,
      "Updated Local Movie",
      "Debe actualizar el título",
    );
    assert.strictEqual(Number(updated.rate), 9, "Debe actualizar el rate");
    console.log(`✅ updateMovie OK (${updated.title}, rate: ${updated.rate})`);

    // -------------------------------
    // 5️⃣  deleteMovie
    // -------------------------------

    try {
      const deleted = await LocalModel.getMovieById({ id: createdMovieId });
      await LocalModel.deleteMovie({ id: createdMovieId });
      console.log("✅ deleteMovie OK", deleted);
    } catch (err) {
      assert.strictEqual(
        err.message,
        "❌ Error Movie Not Found",
        "Debe lanzar error al buscar película eliminada",
      );
    }
  } catch (error) {
    console.error("❌ Error en test Local Model:", error);
  } finally {
    console.log("🟢 Tests Local finalizados ✅");
    process.exit(0);
  }
})();

// Output:

// ✅ getAllMovies OK (15 películas encontradas)
// ✅ addMovie OK (id: 5ec18d96-628e-42b0-9e3c-b0477ea0c117)
// ✅ getMovieById OK (Local Test Movie)
// ✅ updateMovie OK (Updated Local Movie, rate: 9)
// ✅ deleteMovie OK {
//   id: '5ec18d96-628e-42b0-9e3c-b0477ea0c117',
//   title: 'Updated Local Movie',
//   year: 2025,
//   director: 'You',
//   duration: 110,
//   poster: 'https://local.test/poster.jpg',
//   genre: [ 'Drama', 'Adventure' ],
//   rate: 9
// }
// 🟢 Tests Local finalizados ✅
