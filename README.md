# 🎬 Movies REST API

![Node.js CI](https://github.com/AndrewTeleco/movies-rest-api/actions/workflows/nodejs-tests.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Express](https://img.shields.io/badge/Express-4+-blue)
![MySQL](https://img.shields.io/badge/MySQL-8+-orange)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

**Movies REST API** es una API completa para gestionar películas, desarrollada con **Node.js**, **Express** y **MySQL**.  
Incluye un modelo de persistencia local opcional basado en **JSON**, ideal para tests o desarrollo sin base de datos.

---

## 📌 Características

- CRUD completo de películas:
  - Listar todas las películas (opcionalmente por género)
  - Crear nueva película
  - Consultar película por ID
  - Actualizar película
  - Eliminar película
  - Actualizar géneros asociados
- Persistencia opcional:
  - **MySQL** (principal)
  - **Archivo JSON local** (para desarrollo/test)
- Estructura modular siguiendo patrón **MVC**
- Identificación de películas mediante **UUID**
- Métodos `async` consistentes para futura migración a BBDD o API externa

---

## 🛠 Tecnologías

- Node.js 20+
- Express 4+
- MySQL 8+
- mysql2/promise
- UUID para IDs únicos
- Jest / Node assert para tests
- JSON local para persistencia temporal

---

## 🚀 Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/TU_USUARIO/movies-rest-api.git
cd movies-rest-api
Instalar dependencias:

bash
Copiar código
npm install
Configurar base de datos MySQL:

Crear base de datos moviesdb

Crear tablas movie, genre, movie_genres

Opcional: usar DBngin y MySQL Workbench para gestión visual

Iniciar servidor:

bash
Copiar código
npm start
Servidor escuchando en http://localhost:3000 por defecto.

🧪 Tests
Se incluyen tests para MySQL y Local JSON:

bash
Copiar código
npm run test:mysql   # Test MySQL
npm run test:local   # Test Local
Cubren:

getAllMovies

addMovie

getMovieById

updateMovie

updateGenreMovie (si aplica)

deleteMovie

Salida limpia con process.exit(0) y asserts claros.

🔗 Endpoints de la API
Método	Ruta	Descripción	Body / Params
GET	/movies	Listar todas las películas	?genre=Action (opcional)
GET	/movies/:id	Obtener película por ID	id en params
POST	/movies	Crear nueva película	{ title, year, director, duration, poster, genre[], rate }
PUT	/movies/:id	Actualizar película	{ title?, year?, director?, duration?, poster?, genre[], rate? }
PATCH	/movies/:id/genres	Actualizar géneros	{ genre[] }
DELETE	/movies/:id	Eliminar película	id en params

📌 Ejemplo Requests
1️⃣ Crear película

bash
Copiar código
POST /movies
Content-Type: application/json

{
  "title": "Inception",
  "year": 2010,
  "director": "Christopher Nolan",
  "duration": 148,
  "poster": "https://link.to/poster.jpg",
  "genre": ["Action", "Sci-Fi"],
  "rate": 9
}
2️⃣ Respuesta típica

json
Copiar código
{
  "id": "uuid-1234-5678",
  "title": "Inception",
  "year": 2010,
  "director": "Christopher Nolan",
  "duration": 148,
  "poster": "https://link.to/poster.jpg",
  "genres": ["Action", "Sci-Fi"],
  "rate": 9
}
3️⃣ Actualizar película

bash
Copiar código
PUT /movies/uuid-1234-5678
Content-Type: application/json

{
  "title": "Inception Updated",
  "rate": 10
}
4️⃣ Eliminar película

bash
Copiar código
DELETE /movies/uuid-1234-5678
Respuesta: 204 No Content (película eliminada)

📝 Notas
Todos los métodos son async para mantener consistencia entre modelos MySQL y Local JSON.

UUIDs aseguran unicidad y consistencia entre modelos.

Tests locales capturan errores en deleteMovie para simular comportamiento real de API (404).

El modelo Local es ideal para pruebas rápidas sin necesidad de MySQL.

🖤 Autor
Andrés David Aguilar Aguilar – GitHub

Proyecto profesional de portafolio: Node.js + Express + MySQL + REST API.

📄 Licencia
MIT License
```
