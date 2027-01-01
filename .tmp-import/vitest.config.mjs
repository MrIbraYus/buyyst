import { fileURLToPath } from "node:url";
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
export default { root: at(".."), resolve: { alias: { "@": at(".."), "server-only": at("../node_modules/server-only/empty.js") } }, test: { include: [".tmp-import/*.job.ts"] } };
