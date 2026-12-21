// Copia la página web (index.html de la raíz) y sus fuentes a www/, que es lo que va dentro de la app.
// La web sigue saliendo del mismo index.html de siempre; www/ se genera y no se guarda en git.
import { mkdirSync, copyFileSync, cpSync } from "node:fs";
mkdirSync("www", { recursive: true });
copyFileSync("index.html", "www/index.html");
cpSync("fuentes", "www/fuentes", { recursive: true });
console.log("index.html y fuentes/ copiados a www/");
