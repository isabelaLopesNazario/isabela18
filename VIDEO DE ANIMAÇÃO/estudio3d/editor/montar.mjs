// Monta editor/index.html (página única) a partir de editor.html + o código dos bonecos do motor.
// Rode de novo sempre que mudar motor/elenco_mundo.js ou motor/elenco.js:  node editor/montar.mjs
import { readFileSync, writeFileSync } from "node:fs";
const aqui = new URL(".", import.meta.url);
const limpar = (arq) => readFileSync(new URL("../motor/" + arq, aqui), "utf8")
  .replace(/^import .*$/gm, "").replace(/^export /gm, "");
const motor = "// ---- motor/elenco.js (poses)\n" + limpar("elenco.js") + "\n// ---- motor/elenco_mundo.js (bonecos)\n" + limpar("elenco_mundo.js");
const html = readFileSync(new URL("editor.html", aqui), "utf8").replace("/*MOTOR*/", () => motor);
writeFileSync(new URL("index.html", aqui), html);
console.log("editor/index.html pronto", (html.length / 1024).toFixed(0) + " KB");
