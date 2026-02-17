import Database from "better-sqlite3";
import path from "path";

const dbPath =
  process.env.DATABASE_PATH || path.resolve(process.cwd(), "..", "cpg.db");
const db = new Database(dbPath, { readonly: true });

// Маленький хелпер для типизации запросов
export const query = <T>(sql: string, params: any[] = []): T[] => {
  return db.prepare(sql).all(params) as T[];
};

export const queryOne = <T>(sql: string, params: any[] = []): T | undefined => {
  return db.prepare(sql).get(params) as T | undefined;
};

export default db;
