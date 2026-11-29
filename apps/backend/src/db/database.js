import { drizzle } from "drizzle-orm/mysql2";
import { relations } from "./relations.js";
import "dotenv/config";

const db = drizzle(process.env.DATABASE_URL, {relations});

// module.exports = db;
export default db;