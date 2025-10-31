// _____________________________________________________________
// ✅ VALIDATIONS.MJS — Validación de datos con Zod
// _____________________________________________________________
//
// Este módulo define los esquemas y funciones de validación para
// las operaciones de la API REST (POST y PATCH), usando la librería Zod.
//
// ------------------------------------------------------------
// 🚀 Contexto en la arquitectura MVC
// ------------------------------------------------------------
//   • Se ubica en la carpeta "schemas" y actúa como capa de validación.
//   • Es independiente del controlador y del modelo.
//   • El controlador importa estas funciones y valida los datos
//     antes de delegar la lógica de negocio al modelo.
//
// ------------------------------------------------------------

import { z } from "zod";

// __________________ ENUMERACIÓN DE GÉNEROS __________________
//
// Se define una lista estática de géneros válidos.
// Cada película debe incluir al menos uno de ellos.

const GenreEnum = [
  "Action",
  "Adventure",
  "Comedy",
  "Crime",
  "Drama",
  "Fantasy",
  "Horror",
  "Romance",
  "Thriller",
  "Sci-Fi",
];

// __________________ ESQUEMA PRINCIPAL (movieSchema) __________________
//
// Define la estructura que debe tener una película válida
// y los tipos de datos esperados para cada campo.

const movieSchema = z.object({
  title: z.string({
    invalid_type_error: "Movie title must be a string",
    required_error: "Movie title is required",
  }),
  year: z.number().int().min(1930).max(2025),
  director: z.string(),
  duration: z.number().int().positive(),
  rate: z.number().min(0).max(10),

  // Validamos que el poster sea una URL válida de imagen
  poster: z.string().refine(
    (val) => {
      try {
        new URL(val);
        return /\.(jpg|jpeg|png|webp|gif)$/i.test(val);
      } catch {
        return false;
      }
    },
    {
      message:
        "Poster must be a valid image URL (.jpg, .jpeg, .png, .webp, .gif)",
    },
  ),

  // Validamos que cada género pertenezca a la lista definida
  genre: z
    .array(
      z.enum([...GenreEnum], {
        message:
          "Each genre must be one of: Action, Adventure, Comedy, Crime, Drama, Fantasy, Horror, Romance, Thriller, Sci-Fi",
      }),
    )
    .nonempty({ message: "Movie genre must contain at least one genre" }),
});

// __________________ FUNCIONES DE VALIDACIÓN __________________
//
// validateMovies() → valida un objeto completo (para POST)
// validatePartialMovies() → valida un objeto parcial (para PATCH)
//
// Ambas devuelven un objeto con { success, data, error }.

export function validateMovies(object) {
  return movieSchema.safeParse(object);
}

export function validatePartialMovies(object) {
  return movieSchema.partial().safeParse(object);
}

// ------------------------------------------------------------
// 🧠 RESUMEN
// ------------------------------------------------------------
// • Zod asegura que los datos sean consistentes antes de llegar al modelo.
// • Las validaciones están desacopladas del controlador → código más limpio.
// • Ideal para testeo, reusabilidad y mantenimiento.
//
// © 2025 - Proyecto educativo Node.js + Express + Zod (ESM)
// ------------------------------------------------------------
