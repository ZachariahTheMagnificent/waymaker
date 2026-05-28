import fs from "node:fs";
import Wasi from "./wasi.mjs";


let file = fs.readFileSync("functions.wasm");
let executable = await WebAssembly.compile(file);

console.log("Executable exports:");
console.log(WebAssembly.Module.exports(executable));
console.log("Executable imports:");
console.log(WebAssembly.Module.imports(executable));

let runtime = new Wasi();
let module = await WebAssembly.instantiate(executable, {
  wasi_snapshot_preview1: runtime
});

console.log(`1 + 1 is ${module.exports.add(1,1)}`);
