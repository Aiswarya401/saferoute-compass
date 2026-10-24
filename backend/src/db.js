import mysql from "mysql2/promise";

for (const k of ["DB_HOST", "DB_USER", "DB_NAME", "JWT_SECRET"]) {
  if (!process.env[k]) throw new Error(`Missing environment variable ${k}. Copy .env.example to .env.`);
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});
