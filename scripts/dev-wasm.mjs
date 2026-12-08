/**
 * `npm run dev:wasm`: run the dev server with the WebAssembly build of Next's compiler.
 *
 * For machines where a security policy (e.g. Windows Smart App Control / Application
 * Control) blocks Next's native compiler (next-swc.*.node). Turbopack needs the native
 * binary, so this uses webpack. Slower than `npm run dev`, but it works everywhere.
 *
 * One-time setup:  npm i --no-save @next/swc-wasm-nodejs@<your next version>
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const nextVersion = require("next/package.json").version;
const wasmDir = path.join(root, "node_modules", "@next", "swc-wasm-nodejs");

if (!fs.existsSync(path.join(wasmDir, "wasm.js"))) {
  console.error(`\nThe WebAssembly compiler isn't installed. Run this once, then try again:\n\n  npm i --no-save @next/swc-wasm-nodejs@${nextVersion}\n`);
  process.exit(1);
}

const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, "dev", "--webpack", ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
  // NEXT_TEST_WASM_DIR points Next straight at the installed package, so it never
  // tries to download a copy (which fails on locked-down machines).
  env: { ...process.env, NEXT_TEST_WASM: "1", NEXT_TEST_WASM_DIR: wasmDir },
});
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
