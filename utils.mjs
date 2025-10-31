import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export function readJSON(pathToFile) {
  // Obtener ruta real del fichero actual
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  // Leer el JSON de forma segura:
  const moviesRaw = readFileSync(join(__dirname, pathToFile), "utf-8");
  return JSON.parse(moviesRaw);
}
