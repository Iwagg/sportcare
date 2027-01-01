import { existsSync } from "node:fs";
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
      name: "SportCare Pro · THALYOS Sport Management",
      icons: [{ src: "/thalyos.svg", sizes: "any", type: "image/svg+xml" }],
      background_color: "#01152D",
      short_name: "SportCare",
      start_url: "/",
      display: "standalone",
      theme_color: "#01152D",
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
if (existsSync("app/thalyos.jpg")) {
  const logo = read("app/thalyos.jpg").toString("base64");
  assets["/thalyos.jpg"] = [logo, "image/jpeg"];
  assets["/thalyos.svg"] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="63 421 430 430"><rect x="63" y="421" width="430" height="430" fill="#01152d"/><defs><clipPath id="runner"><rect x="63" y="421" width="399" height="430"/></clipPath></defs><image width="1254" height="1254" x="0" y="0" href="data:image/jpeg;base64,${logo}" clip-path="url(#runner)"/></svg>`,
    "image/svg+xml",
  ];
} else {
  assets["/thalyos.jpg"] = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1254" height="1254"><rect width="100%" height="100%" fill="#01152d"/><text x="627" y="672" text-anchor="middle" fill="#00d47f" font-size="192" font-weight="bold" font-family="sans-serif">THALYOS</text></svg>',
    "image/svg+xml",
  ];
  assets["/thalyos.svg"] = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#01152d" d="M0 0H64V64H0Z"/><path fill="#00d47f" d="M10 10H54V20H37V55H27V20H10Z"/></svg>',
    "image/svg+xml",
  ];
}
for (const [family, range] of [
  ["inter", "latin"],
  ["noto-sans-arabic", "arabic"],
]) {
  const dir = "node_modules/@fontsource-variable/" + family;
  assets["/" + family + ".woff2"] = [
    read(
      dir + "/files/" + family + "-" + range + "-wght-normal.woff2",
    ).toString("base64"),
    "font/woff2",
  ];
  assets["/" + family + "-license.txt"] = [
    read(dir + "/LICENSE", "utf8"),
    "text/plain;charset=utf-8",
  ];
}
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
