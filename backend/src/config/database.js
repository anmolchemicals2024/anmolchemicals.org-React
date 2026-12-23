import "./env.js";
import mysql from "mysql2/promise";
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  dateStrings: true,
  charset: "utf8mb4",
  connectTimeout: 5000,
  multipleStatements: false,
});
export async function rows(sql, params = [], connection = pool) {
  return (await connection.execute(sql, params))[0];
}
