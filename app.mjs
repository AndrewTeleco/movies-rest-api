// _____________________________________________________________
// 🌐 APP.JS — Núcleo de la aplicación Express (Arquitectura MVC)
// _____________________________________________________________
//
// Este módulo exporta la función createApp(), que genera y configura
// una instancia de Express lista para ser usada por cualquier servidor.
//
// Gracias a la inyección de dependencias, esta misma app puede funcionar
// con distintos modelos (MySQL, ficheros locales, etc.) sin modificar
// absolutamente nada del código interno.
//
// ------------------------------------------------------------
// 🧩 ESTRUCTURA BASE DEL PROYECTO
// ------------------------------------------------------------
// 1️⃣ Controllers → Lógica de negocio y validaciones
// 2️⃣ Models → Acceso y manipulación de datos (MySQL o JSON local)
// 3️⃣ Routes → Definen endpoints y delegan al controlador
// 4️⃣ Middlewares → Gestionan CORS, parsing JSON, seguridad, etc.
//
// Beneficios de esta estructura modular:
// - Código limpio, escalable y fácilmente testeable
// - Separación clara de responsabilidades (patrón MVC)
// - Cambio de fuente de datos sin alterar controladores ni rutas
// - Ideal para entornos de desarrollo y producción
// ------------------------------------------------------------

import express, { json } from "express";
import { createMoviesRouter } from "./routes/movies.mjs";
import { corsMiddleware } from "./middlewares/cors.mjs";

export const createApp = ({ movieModel }) => {
  const app = express();

  // __________________ MIDDLEWARES GLOBALES __________________
  //
  // Estos middlewares se aplican a todas las rutas de la aplicación.
  //  - json(): parsea automáticamente los cuerpos JSON de las peticiones.
  //  - corsMiddleware(): permite peticiones desde dominios externos (CORS).
  //  - disable("x-powered-by"): oculta la cabecera de Express por seguridad.

  app.use(json());
  app.use(corsMiddleware());
  app.disable("x-powered-by");

  // ___________________ RUTAS PRINCIPALES /movies ___________________
  //
  // - Todas las rutas relacionadas con películas están agrupadas en un router.
  // - Este router se genera dinámicamente con createMoviesRouter(), al que
  //   se le inyecta el modelo correspondiente (local o MySQL).
  //
  // Ejemplo de endpoints manejados por moviesRouter:
  //   • GET    /movies           → lista todas las películas o filtra por género
  //   • GET    /movies/:id       → obtiene una película por ID
  //   • POST   /movies           → añade una nueva película
  //   • PATCH  /movies/:id       → actualiza campos concretos
  //   • DELETE /movies/:id       → elimina una película existente

  app.use("/movies", createMoviesRouter({ movieModel }));

  // ___________________ PETICIONES NO MANEJADAS (404) ___________________
  //
  // Cualquier ruta que no coincida con las definidas devuelve un error 404.
  // Esto asegura una respuesta controlada incluso ante endpoints inexistentes.

  app.use((_, res) => {
    res.status(404).send("<h1>❌ Error 404 - Recurso no encontrado</h1>");
  });

  // No levantamos el servidor aquí (ni escuchamos el puerto),
  // ya que eso se realiza externamente en server-local.mjs o server-with-mysql.mjs.
  // Así mantenemos la app totalmente desacoplada y reutilizable.
  return app;
};

// ------------------------------------------------------------
// 🧠 RESUMEN TÉCNICO
// ------------------------------------------------------------
// • createApp() encapsula toda la configuración base de Express.
// • No se ejecuta directamente: cada servidor (local o MySQL) la invoca
//   y decide cómo y dónde levantar la app.
// • Gracias a la inyección de dependencias, el modelo de datos es
//   intercambiable sin alterar controladores, rutas ni middlewares.
// ------------------------------------------------------------
//
// © 2025 - Proyecto educativo Node.js + Express (ESM) con arquitectura MVC
// ------------------------------------------------------------------------
//
// 🪄 Esquema conceptual MVC aplicado a esta app:
//
//   ┌───────────────┐        ┌────────────────┐        ┌────────────────────┐
//   │     VISTA     │  --->  │   CONTROLADOR  │  --->  │       MODELO       │
//   │ (Frontend /   │        │ (Lógica y      │        │ (Acceso a datos:   │
//   │  JSON output) │  <---  │ validaciones)  │  <---  │  MySQL / Local)    │
//   └───────────────┘        └────────────────┘        └────────────────────┘
//
// 🔄 Flujo general:
//   1. El usuario (cliente) realiza una petición HTTP a /movies.
//   2. El router la redirige al método correspondiente del controlador.
//   3. El controlador invoca al modelo para obtener o modificar los datos.
//   4. El modelo responde y el controlador devuelve el resultado como JSON.
//
// Este diseño te permite escalar fácilmente: añadir nuevas entidades,
// middlewares, validaciones o incluso cambiar la base de datos sin tocar
// el núcleo de la aplicación.
