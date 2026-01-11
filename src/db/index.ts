import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { serverConfig } from "../config";

const pool = new Pool({
  connectionString: serverConfig.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
