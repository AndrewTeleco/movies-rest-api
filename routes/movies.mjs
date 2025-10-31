// _____________________________________________________________
// 🎬 MOVIES.ROUTER.MJS — Definición de rutas para /movies
// _____________________________________________________________
//
// Este módulo define todas las rutas relacionadas con películas
// (endpoints REST del recurso /movies) y delega la lógica de negocio
// al controlador correspondiente.
//
// ------------------------------------------------------------
// 🧩 FUNCIÓN PRINCIPAL: createMoviesRouter()
// ------------------------------------------------------------
//   Recibe un objeto { movieModel } (inyectado desde app.mjs)
//   y devuelve un router totalmente configurado y autónomo.
//
//   Esto permite que el mismo router funcione indistintamente
//   con distintas fuentes de datos (por ejemplo, MySQL o JSON local),
//   sin modificar nada dentro del router ni del controlador.
//
// ------------------------------------------------------------

import { Router } from "express";
import { MovieController } from "../controllers/movies.mjs";

export const createMoviesRouter = ({ movieModel }) => {
  const moviesRouter = Router();

  // __________________ CONTROLADOR INYECTADO __________________
  //
  // Creamos una instancia del controlador, pasándole el modelo
  // (movieModel) que define cómo acceder y manipular los datos.
  //
  // Gracias a esta inyección de dependencias, el router no necesita
  // conocer los detalles de implementación del modelo.

  const movieController = new MovieController({ movieModel });

  // __________________ DEFINICIÓN DE RUTAS CRUD __________________
  //
  // Cada ruta delega la lógica al método correspondiente del controlador.
  // El router solo define las URLs y métodos HTTP, sin lógica de negocio.
  //
  // RESTful endpoints disponibles:
  //
  // • GET    /movies        → Devuelve todas las películas o filtra por género
  // • GET    /movies/:id    → Devuelve una película específica
  // • POST   /movies        → Añade una nueva película
  // • PATCH  /movies/:id    → Actualiza campos concretos de una película
  // • DELETE /movies/:id    → Elimina una película existente
  //
  // Esta estructura asegura una clara separación de responsabilidades
  // (Rutas → Controlador → Modelo).

  moviesRouter.get("/", movieController.getAllMovies);
  moviesRouter.get("/:id", movieController.getMovieById);
  moviesRouter.post("/", movieController.addMovie);
  moviesRouter.patch("/:id", movieController.updateMovie);
  moviesRouter.delete("/:id", movieController.deleteMovie);

  // __________________ RETORNO DEL ROUTER CONFIGURADO __________________
  //
  // Este router será registrado en app.mjs bajo el prefijo "/movies",
  // por lo que todas las rutas aquí definidas estarán accesibles como:
  //   http://localhost:1234/movies/
  //   http://localhost:1234/movies/:id

  return moviesRouter;
};

// ------------------------------------------------------------
// 🧠 RESUMEN TÉCNICO
// ------------------------------------------------------------
// • El router actúa como "puente" entre Express y el controlador.
// • No contiene lógica de negocio ni validaciones: eso es tarea
//   del controlador (MovieController) y el modelo (MovieModel).
// • Patrón seguido: Inversión de dependencias (Dependency Injection).
//
// Beneficios:
//   ✅ Modularidad total (router y controlador desacoplados)
//   ✅ Mantenibilidad y testabilidad elevadas
//   ✅ Reutilización de código entre distintos servidores o modelos
//
// © 2025 - Proyecto educativo Node.js + Express (ESM) con arquitectura MVC
// ------------------------------------------------------------
