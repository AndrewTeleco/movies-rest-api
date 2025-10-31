// _____________________________________________________________
// 🎬 MOVIECONTROLLER.MJS — Controlador del recurso /movies
// _____________________________________________________________
//
// Este controlador actúa como intermediario entre el router
// y el modelo. Se encarga de:
//   • Recibir y procesar las peticiones del router.
//   • Validar los datos (mediante funciones de schemas/validations.mjs).
//   • Delegar la lógica de negocio al modelo (MovieModel).
//   • Enviar respuestas HTTP (JSON) coherentes.
//
// ------------------------------------------------------------

import {
  validateMovies,
  validatePartialMovies,
} from "../schemas/validations.mjs";

export class MovieController {
  // ---------------------------------------------------
  // 🎯 Constructor:
  // Recibe el modelo como dependencia externa (inyección).
  // Esto permite cambiar la fuente de datos (local o MySQL)
  // sin modificar el controlador.
  // ---------------------------------------------------
  constructor({ movieModel }) {
    this.movieModel = movieModel;
  }

  /**
   * GET /movies
   * Obtiene todas las películas o filtra por género (query param ?genre=)
   */
  getAllMovies = async (req, res) => {
    const { genre } = req.query;
    const movies = await this.movieModel.getAllMovies({ genre });
    res.json(movies);
  };

  /**
   * GET /movies/:id
   * Obtiene una película por su ID
   * → Devuelve 404 si no existe
   */
  getMovieById = async (req, res) => {
    const { id } = req.params;
    try {
      const movie = await this.movieModel.getMovieById({ id });
      res.json(movie);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  };

  /**
   * POST /movies
   * Añade una nueva película tras validar los datos con Zod
   * → Devuelve 400 si la validación falla
   */
  addMovie = async (req, res) => {
    const movie = validateMovies(req.body);
    if (!movie.success)
      return res.status(400).json({ error: JSON.parse(movie.error.message) });

    const newMovie = await this.movieModel.addMovie(movie);
    res.status(201).json(newMovie);
  };

  /**
   * DELETE /movies/:id
   * Elimina una película por ID
   * → Devuelve 404 si la película no existe
   */
  deleteMovie = async (req, res) => {
    const { id } = req.params;
    try {
      await this.movieModel.deleteMovie({ id });
      res.status(200).json({ message: "Movie deleted" });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  };

  /**
   * PATCH /movies/:id
   * Actualiza parcialmente una película
   * → Valida los datos con validatePartialMovies()
   * → Devuelve 400 si hay errores o 404 si no existe
   */
  updateMovie = async (req, res) => {
    const movie = validatePartialMovies(req.body);

    if (!movie.success)
      return res.status(400).json({ error: JSON.parse(movie.error.message) });

    const { id } = req.params;
    try {
      const updatedMovie = await this.movieModel.updateMovie({ id, movie });
      res.status(200).json(updatedMovie);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  };
}

// ------------------------------------------------------------
// 🧠 Nota técnica sobre las funciones flecha
// ------------------------------------------------------------
//
// Express pierde el contexto de this cuando se pasa un método de clase
// directamente como callback (p. ej. router.get('/movies', controller.getAllMovies)).
//
// Al definir los métodos del controlador como funciones flecha,
// se mantiene el contexto de this y podemos acceder correctamente
// a this.movieModel dentro de cada método.
//
// ------------------------------------------------------------
// 🧾 RESUMEN
// ------------------------------------------------------------
// • Controlador = intermediario entre rutas (router) y modelo (MovieModel).
// • Las validaciones se realizan en schemas/validations.mjs con Zod.
// • El controlador maneja errores y responde con códigos HTTP claros.
// • Patrón: Dependency Injection + Separation of Concerns.
//
// © 2025 - Proyecto educativo Node.js + Express (MVC + Zod)
// ------------------------------------------------------------
