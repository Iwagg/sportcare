import { createServer } from "node:http";
import worker from "../dist/server/index.js";
import { fixture } from "./mock.mjs";
const mock = fixture();
global.fetch = mock.run;
createServer(async (req, res) => {
  let r = await worker.fetch(
    new Request("http://" + req.headers.host + req.url, {
      headers: {
        ...req.headers,
        "oai-authenticated-user-id": "local",
        "oai-authenticated-user-email": "owner@example.test",
        origin: "http://" + req.headers.host,
      },
      method: req.method,
      body: req.method === "PUT" ? req : undefined,
      duplex: "half",
    }),
    mock.env,
  );
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(Number(process.env.PORT || 5173), "0.0.0.0");
