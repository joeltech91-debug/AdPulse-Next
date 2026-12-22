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
const targetCollation = "utf8mb4_0900_ai_ci";
let connection;

try {
  if (typeof connectionOptions === "string") {
    const url = new URL(connectionOptions);
    connection = await mysql.createConnection({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
      charset: "utf8mb4",
      multipleStatements: true,
    });
  } else {
    connection = await mysql.createConnection({
      ...connectionOptions,
      multipleStatements: true,
    });
  }

  await connection.query(`SET NAMES utf8mb4 COLLATE ${targetCollation}`);
  await connection.query(sql);

  // Normalize every table in the selected application database so string
  // comparisons never mix utf8mb4_0900_ai_ci and utf8mb4_unicode_ci.
  const [tables] = await connection.query(
    "SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'"
  );
  for (const row of tables) {
    const tableName = row[Object.keys(row)[0]];
    const escapedTableName = "`" + String(tableName).replace(/`/g, "``") + "`";
    await connection.query(
      `ALTER TABLE ${escapedTableName} CONVERT TO CHARACTER SET utf8mb4 COLLATE ${targetCollation}`
    );
  }

  console.log(`AdPulse : bootstrap exécuté et ${tables.length} table(s) harmonisée(s) en ${targetCollation}. Aucune table ni donnée n'a été supprimée.`);
} catch (error) {
  console.error("Échec du bootstrap MySQL :", error.message);
  process.exitCode = 1;
} finally {
  if (connection) await connection.end();
}
