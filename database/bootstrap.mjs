import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const connectionOptions = process.env.DATABASE_URL
  ? process.env.DATABASE_URL
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_DATABASE,
      charset: "utf8mb4",
    };

if (typeof connectionOptions !== "string" &&
    (!connectionOptions.user || !connectionOptions.database)) {
  console.error("Configure DATABASE_URL ou DB_HOST, DB_USER et DB_DATABASE dans .env.local.");
  process.exit(1);
}

const sql = await readFile(new URL("./bootstrap.sql", import.meta.url), "utf8");
let connection;

try {
  connection = typeof connectionOptions === "string"
    ? await mysql.createConnection({ uri: connectionOptions, multipleStatements: true })
    : await mysql.createConnection({ ...connectionOptions, multipleStatements: true });

  await connection.query(sql);
  console.log("AdPulse : bootstrap MySQL exécuté. Les tables existantes n'ont pas été supprimées ni vidées.");
} catch (error) {
  console.error("Échec du bootstrap MySQL :", error.message);
  process.exitCode = 1;
} finally {
  if (connection) await connection.end();
}
