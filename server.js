// Small single-process crew service. Only public profile fields and active dates leave the device.
const http = require("node:http"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const file = process.env.STORE || "crew-data.json";
let db = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file))
  : { people: {}, rooms: {} };

const apply = require("./crew.cjs");
function update(params) {
  const next = structuredClone(db);
  const result = apply(next, params, () =>
    crypto.randomBytes(5).toString("hex").toUpperCase(),
  );
  const data = JSON.stringify(next);
  if (JSON.stringify(db) !== data) {
    fs.writeFileSync(file + ".tmp", data);
    fs.renameSync(file + ".tmp", file);
    db = next;
  }
  return result;
}
module.exports = http
  .createServer(async (req, res) => {
    const headers = {
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    };
    if (req.method === "OPTIONS") {
      res.writeHead(204, headers);
      return res.end();
    }
    if (req.url === "/sync" && req.method === "POST") {
      res.writeHead(200, { ...headers, "Content-Type": "application/json" });
      try {
        let s = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          s += chunk;
          if (s.length >= 80000) throw Error("Too much data");
        }
        res.end(JSON.stringify(update(JSON.parse(s))));
      } catch (e) {
        res.end(JSON.stringify({ error: e.message }));
      }
      return;
    }
    let path = req.url.split("?")[0].slice(1) || "index.html";
    if (
      !/^(index\.html|app\.js|style\.css|trail\.svg|font\.woff2|move-(?:[0-2]\d|3[0-4])\.(?:gif|png))$/.test(
        path,
      )
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, {
      "Content-Type": {
        html: "text/html; charset=utf-8",
        js: "text/javascript; charset=utf-8",
        css: "text/css",
        svg: "image/svg+xml",
        gif: "image/gif",
        png: "image/png",
        woff2: "font/woff2",
      }[path.split(".").pop()],
    });
    fs.createReadStream(__dirname + "/public/" + path).pipe(res);
  })
  .listen(process.env.PORT || 8787, function () {
    console.log("MoveTroop ready at http://localhost:" + this.address().port);
  });
