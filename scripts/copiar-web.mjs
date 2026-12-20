// Copia la página web (index.html de la raíz) a www/, que es lo que va dentro de la app.
// La web sigue saliendo del mismo index.html de siempre; www/ se genera y no se guarda en git.
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("www", { recursive: true });
copyFileSync("index.html", "www/index.html");
console.log("index.html copiado a www/");
