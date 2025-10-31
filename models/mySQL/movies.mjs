/*
 * 🎬 MovieModel (MySQL)
 *
 * Modelo que gestiona las operaciones CRUD sobre la base de datos `moviesdb`
 * utilizando MySQL y el paquete `mysql2/promise`.
 *
 * 📘 Contenido:
 *   1️⃣ Introducción: DBngin y MySQL Workbench
 *   2️⃣ Configuración de conexión
 *   3️⃣ Clase MovieModel (CRUD completo)
 *   4️⃣ Notas sobre SQL y orden de ejecución
 */

/* -------------------------------------------------------------------------- */
/* 🧠 1️⃣ Introducción: DBngin y MySQL Workbench                               */
/* -------------------------------------------------------------------------- */

/**
 * 🔹 DBngin
 * Es una herramienta que permite crear y ejecutar servidores locales de bases de datos
 * (MySQL, PostgreSQL o Redis) sin configuraciones manuales complicadas. Es el servicio
 * que “enciende” el motor de base de datos en tu máquina.
 *
 * 🔹 MySQL Workbench
 * Es una herramienta visual para diseñar y administrar bases de datos MySQL.
 * Permite crear tablas, relaciones, escribir y probar consultas SQL, gestionar usuarios
 * y analizar el rendimiento del servidor.
 *
 * 👉 En resumen:
 *    - DBngin ejecuta el servidor MySQL.
 *    - Workbench proporciona la interfaz visual para interactuar con él.
 *
 * 💡 Dependencia necesaria:
 *    npm install --save mysql2
 */

/* -------------------------------------------------------------------------- */
/* ⚙️ 2️⃣ Configuración de conexión a MySQL                                    */
/* -------------------------------------------------------------------------- */

import mysql from "mysql2/promise";

// Configuración de la conexión al servidor MySQL
const config = {
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
  database: "moviesdb",
  connectionLimit: 10, // Manejo eficiente de conexiones simultáneas
};

// Crear un pool de conexiones (recomendado frente a una conexión única)
const pool = mysql.createPool(config);

/* -------------------------------------------------------------------------- */
/* 🎞️ 3️⃣ Clase MovieModel (DAO con operaciones CRUD)                          */
/* -------------------------------------------------------------------------- */

/**
 * La clase `MovieModel` actúa como un DAO (Data Access Object).
 *
 * Se encarga de interactuar directamente con la base de datos MySQL,
 * delegando la lógica de negocio a los controladores.
 *
 * Todos sus métodos son estáticos, ya que no mantiene estado interno.
 */
export class MovieModel {
  /* ---------------------------------------------------------------------- */
  /* 🔍 Obtener todas las películas (con o sin filtro por género)           */
  /* ---------------------------------------------------------------------- */
  static async getAllMovies({ genre }) {
    const genreFilter = genre
      ? `WHERE mov.id IN ( 
          -- Subconsulta para filtrar pelis que sean de un género requerido
          SELECT movie_id
            FROM movie_genres mg
            JOIN genre g ON g.id = mg.genre_id
            WHERE LOWER(g.name) = ?
        )`
      : "";

    const params = genre ? [genre.toLowerCase()] : [];

    /**
     * ⚡ Consulta SQL:
     *   - JOIN con movie_genres y genre para obtener géneros de cada película.
     *   - JSON_ARRAYAGG agrupa los géneros en un array por película.
     *   - Filtrado opcional por género usando subconsulta.
     */

    const [movies] = await pool.query(
      `SELECT 
          BIN_TO_UUID(mov.id) AS id,
          mov.title,
          mov.year,
          mov.director,
          mov.duration,
          mov.poster,
          JSON_ARRAYAGG(gnr.name) AS genres,
          mov.rate
        FROM movie mov
        JOIN movie_genres mgn ON mgn.movie_id = mov.id
        JOIN genre gnr ON gnr.id = mgn.genre_id
        ${genreFilter}
        GROUP BY mov.id
        ORDER BY mov.title;`,
      params,
    );

    return movies;
  }

  /* ---------------------------------------------------------------------- */
  /* 🎯 Obtener una película por ID                                          */
  /* ---------------------------------------------------------------------- */
  static async getMovieById({ id }) {
    /**
     * ⚡ Consulta SQL:
     *   - LEFT JOIN para obtener todos los géneros asociados a la película,
     *     asegurando que incluso si la película no tiene géneros asignados,
     *     seguirá apareciendo en el resultado.
     *   - Agrupa los géneros por película usando JSON_ARRAYAGG.
     *   - Convierte el ID de la película de BIN a UUID.
     */
    const [movie] = await pool.query(
      `SELECT 
          BIN_TO_UUID(mov.id) AS id,
          mov.title,
          mov.year,
          mov.director,
          mov.duration,
          mov.poster,
          JSON_ARRAYAGG(gnr.name) AS genres,
          mov.rate
        FROM moviesdb.movie mov
        LEFT JOIN moviesdb.movie_genres mgn ON mgn.movie_id = mov.id
        LEFT JOIN moviesdb.genre gnr ON gnr.id = mgn.genre_id
        WHERE mov.id = UUID_TO_BIN(?)
        GROUP BY mov.id
        ORDER BY mov.title;`,
      [id],
    );

    // Retorna null si no se encuentra la película
    return movie.length > 0 ? movie : null;
  }

  /* ---------------------------------------------------------------------- */
  /* ➕ Insertar una nueva película                                          */
  /* ---------------------------------------------------------------------- */
  static async addMovie(movie) {
    const { title, year, director, duration, poster, genre, rate } = {
      ...movie.data,
    };

    // Generamos un UUID en MySQL (porque no es autoincremental)
    const [uuidResult] = await pool.query("SELECT UUID() uuid");
    const [{ uuid }] = uuidResult;

    const sql_movie = `
      INSERT INTO movie (
        id,
        title,
        year,
        director,
        duration,
        poster,
        rate
      ) VALUES
      (UUID_TO_BIN(?), ?, ?, ?, ?, ?, ?)
    `;

    const sql_genres = `
      INSERT INTO movie_genres (
        movie_id,
        genre_id
      ) VALUES
      (UUID_TO_BIN(?), (SELECT id FROM genre WHERE name = ?))
    `;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1️⃣ Insertar la película
      await connection.query(sql_movie, [
        uuid,
        title,
        year,
        director,
        duration,
        poster,
        rate,
      ]);

      // 2️⃣ Insertar los géneros asociados
      await Promise.all(
        genre.map((gen) => connection.query(sql_genres, [uuid, gen])),
      );

      // 3️⃣ Confirmar los cambios
      await connection.commit();

      const [newMovie] = await MovieModel.getMovieById({ id: uuid });
      return newMovie;
    } catch (error) {
      await connection.rollback();
      console.error("[MovieModel.addMovie] SQL Error:", error);
      throw new Error(`Error creating movie: ${error.message}`);
    } finally {
      connection.release();
    }
  }

  /* ---------------------------------------------------------------------- */
  /* ❌ Eliminar una película                                                */
  /* ---------------------------------------------------------------------- */
  static async deleteMovie({ id }) {
    await pool.query(`DELETE FROM moviesdb.movie WHERE id = UUID_TO_BIN(?)`, [
      id,
    ]);
  }

  /* ---------------------------------------------------------------------- */
  /* ✏️ Actualizar datos de una película                                    */
  /* ---------------------------------------------------------------------- */
  static async updateMovie({ id, movie }) {
    const movieInfo = movie.data;
    if (Object.keys(movieInfo).length === 0) return null;

    let sql_movie = "SET";
    let values = [];

    for (const field in movieInfo) {
      if (field === "genre") {
        // Los géneros se actualizan mediante un método específico
        await MovieModel.updateGenreMovie(id, movieInfo[field]);
      } else {
        sql_movie += ` ${field} = ?,`;
        values.push(movieInfo[field]);
      }
    }

    sql_movie = sql_movie.replace(/,\s*$/, "");
    values.push(id);

    await pool.query(
      `UPDATE moviesdb.movie
        ${sql_movie}
        WHERE id = UUID_TO_BIN(?)`,
      values,
    );

    const updatedMovie = await MovieModel.getMovieById({ id });
    return updatedMovie ? updatedMovie[0] : null;
  }

  /* ---------------------------------------------------------------------- */
  /* 🎭 Actualizar géneros asociados a una película                         */
  /* ---------------------------------------------------------------------- */
  static async updateGenreMovie(id, genre) {
    // 1️⃣ Borrar los géneros actuales
    await pool.query(
      `DELETE FROM movie_genres WHERE movie_id = UUID_TO_BIN(?)`,
      [id],
    );

    // 2️⃣ Insertar los nuevos géneros
    const sql_genres = `
      INSERT INTO moviesdb.movie_genres
      (movie_id, genre_id)
      VALUES
      (UUID_TO_BIN(?), (SELECT id FROM genre WHERE name = ?))
    `;

    await Promise.all(genre.map((gen) => pool.query(sql_genres, [id, gen])));
  }
}

/* -------------------------------------------------------------------------- */
/* 📚 4️⃣ Nota técnica: Orden lógico de ejecución en SQL                      */
/* -------------------------------------------------------------------------- */

/**
 * 💡 MySQL ejecuta las partes de una consulta en este orden:
 *
 *   1️⃣ FROM
 *   2️⃣ JOIN
 *   3️⃣ WHERE
 *   4️⃣ GROUP BY
 *   5️⃣ HAVING
 *   6️⃣ SELECT
 *   7️⃣ ORDER BY
 *
 * Esto significa que:
 *   - El `WHERE` filtra filas antes del `GROUP BY`.
 *   - El `HAVING` filtra después de agrupar (sobre los resultados agregados).
 */
