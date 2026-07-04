const { Pool } = require("pg");
require("dotenv").config();

const TABLES = [
  "User",
  "Cliente",
  "Vehiculo",
  "Credito",
  "CronogramaPago",
  "EntidadFinanciera",
  "ProductoFinanciero",
  "Promocion",
  "BankConfig"
];

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : false
      }
    : {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "postgres",
        database: process.env.DB_NAME || "altoque_db"
      }
);

function quoteTableNames(sql) {
  let normalized = sql.replace(/`([^`]+)`/g, '"$1"');

  for (const table of TABLES) {
    const quoted = `"${table}"`;
    normalized = normalized.replace(
      new RegExp(`\\b(FROM|JOIN|INTO|UPDATE)\\s+${table}\\b`, "g"),
      `$1 ${quoted}`
    );
    normalized = normalized.replace(
      new RegExp(`\\bDELETE\\s+FROM\\s+${table}\\b`, "g"),
      `DELETE FROM ${quoted}`
    );
  }

  return normalized.replace(/DATE_ADD\(NOW\(\),\s*INTERVAL\s+1\s+DAY\)/gi, "NOW() + INTERVAL '1 day'");
}

function convertPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function normalizeSql(sql) {
  return convertPlaceholders(quoteTableNames(sql));
}

function toMysqlStyleResult(result, sql) {
  const command = String(sql).trim().split(/\s+/)[0].toUpperCase();
  const metadata = {
    affectedRows: result.rowCount,
    rowCount: result.rowCount,
    insertId: null
  };

  if (result.rows && result.rows.length > 0) {
    const first = result.rows[0];
    const firstKey = Object.keys(first)[0];
    metadata.insertId = first[firstKey];
  }

  if (command === "SELECT" || command === "WITH") {
    return [result.rows, metadata];
  }

  return [metadata, result.rows];
}

async function query(sql, params = []) {
  const normalized = normalizeSql(sql);
  const result = await pool.query(normalized, params);
  return toMysqlStyleResult(result, normalized);
}

async function getConnection() {
  const client = await pool.connect();

  return {
    async query(sql, params = []) {
      const normalized = normalizeSql(sql);
      const result = await client.query(normalized, params);
      return toMysqlStyleResult(result, normalized);
    },
    beginTransaction() {
      return client.query("BEGIN");
    },
    commit() {
      return client.query("COMMIT");
    },
    rollback() {
      return client.query("ROLLBACK");
    },
    release() {
      client.release();
    }
  };
}

module.exports = {
  query,
  getConnection,
  raw: pool
};
