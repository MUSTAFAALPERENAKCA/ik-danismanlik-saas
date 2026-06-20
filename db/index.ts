import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL!;

// Neon (production) HTTP üzerinden, lokal/Docker Postgres (DEMO_MODE/dev) ise
// standart TCP sürücüsüyle bağlanır — ikisi de aynı db.select()/insert() API'sini sağlar.
export const db = databaseUrl.includes("neon.tech")
  ? drizzleNeon(neon(databaseUrl), { schema })
  : drizzlePg(new Pool({ connectionString: databaseUrl }), { schema });
