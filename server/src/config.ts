import path from "node:path";

export const PORT = Number(process.env.PORT ?? 4000);
export const JWT_SECRET =
  process.env.JWT_SECRET ?? "change-this-in-production-to-a-random-secret";
export const DATABASE_PATH = path.resolve(process.cwd(), "server", "data", "users.db");
