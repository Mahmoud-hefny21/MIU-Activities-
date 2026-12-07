require('dotenv').config();
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { ConnectionPool } = require('mssql');
const { sqlConfig, sqlPrefix } = require('../database/config');

async function main() {
  if (!process.argv.includes('--apply')) throw new Error('Run with --apply to install CirclePass storage.');
  require('./sqlserver-migrate.cjs').targetGate();
  const config = sqlConfig();
  const prefix = sqlPrefix();
  const user = process.env[prefix + '_OPERATIONS_USER'];
  const password = process.env[prefix + '_OPERATIONS_PASSWORD'];
  if (user || password) {
    if (!user || !password) throw new Error('Both operations credentials are required.');
    Object.assign(config, { user, password });
  }
  const pool = await new ConnectionPool(config).connect();
  try {
    await pool.request().batch(readFileSync(join(__dirname, '../database/migrations/016-circle-pass.sql'), 'utf8'));
    console.log('CirclePass storage is ready.');
  } finally {
    await pool.close();
  }
}
main().catch(error => { console.error('CirclePass migration failed:', error.code || error.name); process.exitCode = 1; });
