// test/movieModel.mysql.test.mjs
/*
 * 🔹 Test completo de MovieModel (MySQL)
 *    - Cubre CRUD completo
 *    - Usa asserts para verificar cada operación
 *    - Sale limpio con process.exit()
 */

import assert from "node:assert";
import { MovieModel as MySQLModel } from "../models/mySQL/movies.mjs";

(async () => {
  let createdMovieId;

  try {
    // -------------------------------
    // 1️⃣ getAllMovies
    // -------------------------------
    const allMovies = await MySQLModel.getAllMovies({});
    assert(Array.isArray(allMovies), "Debe devolver un array de películas");
    console.log(
      `✅ getAllMovies OK (${allMovies.length} películas encontradas)`,
    );

    // -------------------------------
    // 2️⃣ addMovie
    // -------------------------------
    const newMovie = await MySQLModel.addMovie({
      data: {
        title: "Test Movie",
        year: 2025,
        director: "You",
        duration: 120,
        poster: "https://test.com/poster.jpg",
        genre: ["Action", "Comedy"],
        rate: 8,
      },
    });

    // `addMovie` retorna directamente un objeto (no array)
    assert(newMovie?.id, "Debe generar un id único");
    createdMovieId = newMovie.id;
    console.log(`✅ addMovie OK (id: ${createdMovieId})`);

    // -------------------------------
    // 3️⃣ getMovieById
    // -------------------------------
    const movieById = await MySQLModel.getMovieById({ id: createdMovieId });
    assert(
      movieById && movieById.length > 0,
      "Debe devolver la película por ID",
    );

    const movieData = movieById[0];
    assert.strictEqual(
      movieData.title,
      "Test Movie",
      "El título debe coincidir",
    );
    console.log(`✅ getMovieById OK (${movieData.title})`);

    // -------------------------------
    // 4️⃣ updateMovie
    // -------------------------------
    const updated = await MySQLModel.updateMovie({
      id: createdMovieId,
      movie: { data: { title: "Updated Test Movie", rate: 9 } },
    });

    // updateMovie devuelve un objeto (no array)
    assert(updated, "Debe devolver la película actualizada");
    assert.strictEqual(
      updated.title,
      "Updated Test Movie",
      "Debe actualizar el título",
    );
    assert.strictEqual(Number(updated.rate), 9, "Debe actualizar el rate");
    console.log(`✅ updateMovie OK (${updated.title}, rate: ${updated.rate})`);

    // -------------------------------
    // 5️⃣ updateGenreMovie
    // -------------------------------
    await MySQLModel.updateGenreMovie(createdMovieId, ["Drama"]);

    const updatedGenres = await MySQLModel.getMovieById({ id: createdMovieId });
    assert(
      updatedGenres && updatedGenres.length > 0,
      "Debe devolver la película actualizada",
    );
    const genres = updatedGenres[0].genres;
    assert(genres.includes("Drama"), "Debe actualizar los géneros");
    console.log(`✅ updateGenreMovie OK (${genres.join(", ")})`);

    // -------------------------------
    // 6️⃣ deleteMovie
    // -------------------------------
    await MySQLModel.deleteMovie({ id: createdMovieId });
    const deleted = await MySQLModel.getMovieById({ id: createdMovieId });
    assert.strictEqual(
      deleted,
      null,
      "La película debe eliminarse correctamente",
    );
    console.log("✅ deleteMovie OK (película eliminada)");
  } catch (error) {
    console.error("❌ Error en test MySQL Model:", error);
  } finally {
    console.log("🟢 Tests finalizados, servidor cerrado ✅");
    process.exit(0); // <- Sale limpio en Windows y macOS
  }
})();

// Output:

// ✅ getAllMovies OK (26 películas encontradas)
// ✅ addMovie OK (id: c7fc159c-b65a-11f0-b4b4-a029197b9d37)
// ✅ getMovieById OK (Test Movie)
// ✅ updateMovie OK (Updated Test Movie, rate: 9.0)
// ✅ updateGenreMovie OK (Drama)
// ✅ deleteMovie OK (película eliminada)
// 🟢 Tests finalizados, servidor cerrado ✅
