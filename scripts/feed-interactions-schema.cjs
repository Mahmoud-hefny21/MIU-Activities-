require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  if (!process.argv.includes('--apply')) throw new Error('Run with --apply to install Feed interaction storage.');
  if (!require('../database').isSqlProvider) {
    console.log('MongoDB creates Feed interaction storage on first use.');
    return;
  }
  require('./sqlserver-migrate.cjs').targetGate();
  const sql = require('mssql');
  const { sqlConfig, sqlPrefix } = require('../database/config');
  const config = sqlConfig();
  const prefix = sqlPrefix();
  const user = process.env[prefix + '_OPERATIONS_USER'];
  const password = process.env[prefix + '_OPERATIONS_PASSWORD'];
  if (user || password) {
    if (!user || !password) throw new Error('Both operations credentials are required.');
    config.user = user;
    config.password = password;
  }
  const pool = await new sql.ConnectionPool(config).connect();
  try {
    const file = path.join(__dirname, '../database/migrations/013-feed-interactions.sql');
    await pool.request().batch(fs.readFileSync(file, 'utf8'));
    console.log('Feed interaction storage is ready.');
  } finally { await pool.close(); }
}

if (require.main === module) main().catch(error => {
  console.error('Feed interaction migration failed:', error.code || error.name, error.message);
  process.exitCode = 1;
});
