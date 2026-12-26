const fs = require("node:fs"),
  build = require("esbuild");
const files = {};
for (const name of fs.readdirSync("public")) {
  const ext = name.split(".").pop();
  const type = {
    html: "text/html; charset=utf-8",
    js: "text/javascript",
    css: "text/css",
    woff2: "font/woff2",
    svg: "image/svg+xml",
    gif: "image/gif",
    png: "image/png",
    txt: "text/plain",
  }[ext];
  if (type)
    files["/" + name] = [
      type,
      fs.readFileSync("public/" + name).toString("base64"),
    ];
}
build.buildSync({
  entryPoints: ["worker.mjs"],
  format: "esm",
  bundle: true,
  outfile: process.argv[2] || "worker-entry.mjs",
  define: { __MOVE_ASSETS__: JSON.stringify(files) },
});
