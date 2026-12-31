import { build } from "esbuild";
import { readFileSync as read, writeFileSync } from "node:fs";
let result = await build({
  entryPoints: ["app/start.jsx"],
  minify: true,
  bundle: true,
  external: ["/pdf.mjs"],
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
const assets = {
  "/app.js": [result.outputFiles[0].text, "text/javascript;charset=utf-8"],
  "/style.css": [read("app/style.css", "utf8"), "text/css;charset=utf-8"],
  "/manifest.webmanifest": [
    JSON.stringify({
      name: "SportCare Pro",
      short_name: "SportCare",
      start_url: "/",
      display: "standalone",
      theme_color: "#102723",
    }),
    "application/manifest+json",
  ],
};
for (let name of ["pdf", "pdf.worker"])
  assets["/" + name + ".mjs"] = [
    read("node_modules/pdfjs-dist/build/" + name + ".min.mjs", "utf8"),
    "text/javascript",
  ];
assets["/photo"] = [read("app/player.jpg").toString("base64"), "image/jpeg"];
writeFileSync(
  "dist/server/index.js",
  "const assets=" +
    JSON.stringify(assets) +
    ";\n" +
    (
      await build({
        entryPoints: ["worker/index.js"],
        bundle: true,
        format: "esm",
        write: false,
      })
    ).outputFiles[0].text,
);
