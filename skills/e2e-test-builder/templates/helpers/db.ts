// Adapter database untuk verifikasi E2E. Pertahankan SATU blok sesuai DB proyek, hapus sisanya.
// Aturan: hanya boleh terhubung ke database tes.

const url = process.env.TEST_DATABASE_URL ?? '';
if (!/test/i.test(url)) {
  throw new Error('TEST_DATABASE_URL harus menunjuk ke database tes (mengandung "test"). Dibatalkan demi keamanan.');
}

export interface TestDb {
  query<T = any>(sql: string, params?: unknown[]): Promise<T[]>;
  close(): Promise<void>;
}

// ---- Blok A: PostgreSQL (npm i -D pg) ----
import { Pool } from 'pg';
const pool = new Pool({ connectionString: url });
export const db: TestDb = {
  query: async (sql, params = []) => (await pool.query(sql, params as any[])).rows,
  close: () => pool.end(),
};

// ---- Blok B: MySQL/MariaDB (npm i -D mysql2) ----
// import mysql from 'mysql2/promise';
// const conn = await mysql.createConnection(url);
// export const db: TestDb = {
//   query: async (sql, params = []) => (await conn.execute(sql, params as any[]))[0] as any[],
//   close: () => conn.end(),
// };

// ---- Blok C: SQLite (npm i -D better-sqlite3) ----
// import Database from 'better-sqlite3';
// const sqlite = new Database(url.replace(/^file:/, ''));
// export const db: TestDb = {
//   query: async (sql, params = []) => sqlite.prepare(sql).all(...(params as any[])) as any[],
//   close: async () => sqlite.close(),
// };

// ---- Blok D: MongoDB (npm i -D mongodb): gunakan client.db().collection(...).find(...).toArray() ----
