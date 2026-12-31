import { createServer } from "node:http";
import worker from "../dist/server/index.js";
let map = new Map(),
  BUCKET = {
    get: (k) => map.get(k),
    put: async (k, body) => {
      let o = {
        body: await new Response(body).arrayBuffer(),
        httpEtag: '"v1"',
      };
      map.set(k, o);
      return o;
    },
  };
createServer(async (req, res) => {
  let r = await worker.fetch(
    new Request("http://" + req.headers.host + req.url, {
      headers: {
        ...req.headers,
        "oai-authenticated-user-id": "local",
        origin: "http://" + req.headers.host,
      },
      method: req.method,
      body: req.method === "PUT" ? req : undefined,
      duplex: "half",
    }),
    { BUCKET },
  );
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(Number(process.env.PORT || 5173), "0.0.0.0");
