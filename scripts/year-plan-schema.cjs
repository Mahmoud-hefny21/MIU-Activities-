require('dotenv').config();
const fs = require('node:fs'), path = require('node:path');
const file = path.join(__dirname, '../database/migrations/010-year-plan-content.sql');

// Extends the SQL content-request type constraint to include yearly plans.
async function main() {
  if (!process.argv.includes('--apply')) throw new Error('Run with --apply to widen the ContentRequest type check.');
  require('./sqlserver-migrate.cjs').targetGate();
  const sql = require('mssql'), { sqlConfig, sqlPrefix } = require('../database/config');
  const config = sqlConfig(), prefix = sqlPrefix();
  if (process.env[prefix + '_OPERATIONS_USER'] || process.env[prefix + '_OPERATIONS_PASSWORD']) {
    if (!process.env[prefix + '_OPERATIONS_USER'] || !process.env[prefix + '_OPERATIONS_PASSWORD']) throw new Error('Both operations credentials are required.');
    config.user = process.env[prefix + '_OPERATIONS_USER']; config.password = process.env[prefix + '_OPERATIONS_PASSWORD'];
  }
  const pool = await new sql.ConnectionPool(config).connect();
  try {
    await pool.request().batch(fs.readFileSync(file, 'utf8'));
    console.log('ContentRequest now accepts year_plan requests and Club has yearPlanUpdatedAt. No records were changed.');
  } finally { await pool.close(); }
}
if (require.main === module) main().catch((error) => { console.error('Year plan migration failed:', error.code || error.name, error.message); process.exitCode = 1; });
