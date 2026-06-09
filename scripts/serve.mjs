import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { cwd } from "node:process";

const MIME_TYPES = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
]);

const rootDirectory = cwd();
const port = Number.parseInt(process.env.PORT ?? "4173", 10);

const resolvePath = (requestPath) => {
  const sanitizedPath = requestPath === "/" ? "/index.html" : requestPath;
  const normalizedPath = normalize(sanitizedPath).replace(/^(\.\.[/\\])+/, "");
  return join(rootDirectory, normalizedPath);
};

const server = createServer(async (request, response) => {
  if (!request.url) {
    response.writeHead(400);
    response.end("Missing request URL.");
    return;
  }

  const filePath = resolvePath(new URL(request.url, `http://${request.headers.host}`).pathname);

  if (!existsSync(filePath)) {
    response.writeHead(404);
    response.end("Not found.");
    return;
  }

  const fileStat = await stat(filePath);

  if (fileStat.isDirectory()) {
    response.writeHead(403);
    response.end("Directory listing is not supported.");
    return;
  }

  response.writeHead(200, {
    "Content-Type": MIME_TYPES.get(extname(filePath)) ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });

  createReadStream(filePath).pipe(response);
});

server.listen(port, () => {
  console.log(`Regnkoll server listening on http://localhost:${port}`);
});
