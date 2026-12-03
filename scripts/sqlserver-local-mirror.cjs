const crypto = require('node:crypto');
const os = require('node:os');
const sql = require('mssql');
const { loadEnvironment, sqlConfig } = require('../database/config');
const { identifier } = require('../database/schema');
const { schemaSql } = require('./sqlserver-schema.cjs');

const metadataQuery = `SELECT t.name AS [table], c.name AS [name], TYPE_NAME(c.system_type_id) AS [type],
  c.max_length AS [length], c.precision AS [precision], c.scale AS [scale], c.is_nullable AS [nullable],
  c.is_identity AS [identityColumn], c.is_computed AS [computed]
  FROM sys.tables t JOIN sys.columns c ON t.object_id = c.object_id
  WHERE t.schema_id = SCHEMA_ID(N'dbo')
  ORDER BY t.name, c.column_id;`;
const mirrorProperties = 'miu-activities-azure-mirror';
const snapshotProperty = 'miu-activities-azure-verified-snapshot';
const tableName = name => '[dbo].' + identifier(name);
const digest = rows => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const basicTypes = { bit: sql.Bit, int: sql.Int, bigint: sql.BigInt, float: sql.Float, uniqueidentifier: sql.UniqueIdentifier };

function columnType(column) {
  if (column.type === 'datetime2') return sql.DateTime2(column.scale);
  if (column.type === 'nvarchar') return sql.NVarChar(column.length < 0 ? sql.MAX : column.length / 2);
  if (column.type === 'char') return sql.Char(column.length);
  return basicTypes[column.type];
}

async function metadata(request) {
  const { recordset } = await request.query(metadataQuery);
  return Map.groupBy(recordset, column => column.table);
}

function selectRows(name, columns) {
  const key = ['_id', 'id', 'runId'].find(candidate => columns.some(column => column.name === candidate));
  if (!key) throw new Error('No supported verification key for ' + name);
  const order = name === 'PlatformMigrationItem' ? ['runId', 'model', 'documentId'] : [key];
  return `SELECT ${columns.map(c => identifier(c.name)).join(', ')} FROM ${tableName(name)} ORDER BY ${order.map(identifier).join(', ')};`;
}

async function readSnapshot(pool) {
  const transaction = new sql.Transaction(pool);
  await transaction.begin(sql.ISOLATION_LEVEL.SNAPSHOT);
  try {
    const schema = await metadata(new sql.Request(transaction));
    if (!schema.has('Club') || !schema.has('SavedContent')) throw new Error('Azure application schema is incomplete.');
    const tables = [];
    for (const [name, columns] of schema) {
      if (columns.some(column => !columnType(column) || column.identityColumn || column.computed)) {
        throw new Error('Unsupported source column in ' + name);
      }
      const { recordset: rows } = await new sql.Request(transaction).query(selectRows(name, columns));
      tables.push({ name, columns, rows });
    }
    await transaction.commit();
    return tables;
  } catch (error) {
    await transaction.rollback().catch(() => {});
    throw error;
  }
}

async function replaceMirror(pool, snapshot, capturedAt) {
  const schema = await metadata(pool.request());
  for (const { name, columns } of snapshot) {
    const target = schema.get(name);
    if (target?.length !== columns.length) throw new Error('Column count differs in ' + name);
    for (const column of columns) {
      const match = target.find(entry => entry.name === column.name);
      if (!match || ['type', 'length', 'precision', 'scale', 'nullable'].some(key => match[key] !== column[key])) {
        throw new Error('Column differs: ' + name + '.' + column.name);
      }
    }
  }

  const transaction = new sql.Transaction(pool);
  await transaction.begin();
  const request = () => new sql.Request(transaction);
  try {
    const lock = await request().query(`DECLARE @result int;
      EXEC @result = sys.sp_getapplock @Resource = N'miu-platform-write-v1',
        @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
      SELECT @result AS result;`);
    if (lock.recordset[0].result < 0) throw new Error('The mirror is busy.');
    const marker = await request().input('marker', sql.NVarChar, snapshotProperty)
      .query('SELECT CONVERT(nvarchar(33), [value]) AS capturedAt FROM sys.extended_properties WHERE class = 0 AND name = @marker;');
    const previous = marker.recordset[0]?.capturedAt;
    if (previous && previous >= capturedAt) {
      await transaction.commit();
      return false;
    }
    for (const { name } of snapshot) {
      const table = tableName(name);
      await request().batch(`ALTER TABLE ${table} NOCHECK CONSTRAINT ALL; DISABLE TRIGGER ALL ON ${table};`);
    }
    for (const { name, columns, rows } of snapshot) {
      await request().query('DELETE FROM ' + tableName(name));
      if (!rows.length) continue;
      const bulk = new sql.Table('dbo.' + name);
      for (const column of columns) bulk.columns.add(column.name, columnType(column), { nullable: column.nullable });
      for (const row of rows) bulk.rows.add(...columns.map(column => row[column.name] ?? null));
      await request().bulk(bulk);
    }
    for (const { name, columns, rows } of snapshot) {
      const table = tableName(name);
      await request().batch(`ALTER TABLE ${table} WITH CHECK CHECK CONSTRAINT ALL; ENABLE TRIGGER ALL ON ${table};`);
      const target = await request().query(selectRows(name, columns));
      if (digest(target.recordset) !== digest(rows)) throw new Error('Data verification failed for ' + name);
    }
    await request().input('marker', sql.NVarChar, snapshotProperty).input('capturedAt', sql.NVarChar, capturedAt)
      .query(previous ? 'EXEC sys.sp_updateextendedproperty @name = @marker, @value = @capturedAt;'
        : 'EXEC sys.sp_addextendedproperty @name = @marker, @value = @capturedAt;');
    await transaction.commit();
    return true;
  } catch (error) {
    await transaction.rollback().catch(() => {});
    throw error;
  }
}

async function main(mode) {
  if (!['--create', '--refresh'].includes(mode)) throw new Error('Use --create or --refresh.');
  loadEnvironment();
  const azure = sqlConfig({ ...process.env, DATABASE_PROVIDER: 'azuresql' });
  const local = sqlConfig({ ...process.env, DATABASE_PROVIDER: 'sqlserver' });
  const loopback = ['127.0.0.1', 'localhost', '::1', os.hostname().toLowerCase()];
  if (!loopback.includes(local.server.toLowerCase())) throw new Error('The SQL target must be local.');
  const name = local.database + '_azure_mirror';
  identifier(name);
  if (!process.env.SQLSERVER_OPERATIONS_USER || !process.env.SQLSERVER_OPERATIONS_PASSWORD) throw new Error('Local SQL operations credentials are required.');
  const operator = { ...local, user: process.env.SQLSERVER_OPERATIONS_USER, password: process.env.SQLSERVER_OPERATIONS_PASSWORD, requestTimeout: 60000 };
  const pools = [];
  const connect = async config => {
    const pool = new sql.ConnectionPool(config);
    pools.push(pool);
    return pool.connect();
  };
  try {
    const source = await connect(azure);
    const capturedAt = new Date().toISOString();
    const snapshot = await readSnapshot(source);
    const sourceIdentity = crypto.createHash('sha256').update(azure.server.toLowerCase() + '/' + azure.database).digest('hex');
    if (mode === '--create') {
      const master = await connect({ ...operator, database: 'master' });
      const result = await master.request().input('name', sql.NVarChar, name).query('SELECT DB_ID(@name) AS id;');
      if (result.recordset[0].id) throw new Error('The separate local mirror already exists.');
      await master.request().batch('CREATE DATABASE ' + identifier(name) + ';');
    }
    const target = await connect({ ...operator, database: name });
    if (mode === '--create') {
      await target.request().batch(schemaSql());
      await target.request().input('marker', sql.NVarChar, mirrorProperties).input('source', sql.NVarChar, sourceIdentity)
        .query('EXEC sys.sp_addextendedproperty @name = @marker, @value = @source;');
    } else {
      const marker = await target.request().input('marker', sql.NVarChar, mirrorProperties)
        .query('SELECT CONVERT(nvarchar(64), [value]) AS source FROM sys.extended_properties WHERE class = 0 AND name = @marker;');
      if (marker.recordset[0]?.source !== sourceIdentity) throw new Error('This database is not the designated mirror target for this Azure source.');
    }
    const updated = await replaceMirror(target, snapshot, capturedAt);
    console.log(JSON.stringify(updated
      ? { mirror: name, verifiedTables: snapshot.length, verifiedRows: snapshot.reduce((n, table) => n + table.rows.length, 0), capturedAt }
      : { mirror: name, status: 'Newer snapshot already installed' }));
  } finally {
    for (const pool of pools.reverse()) await pool.close().catch(() => {});
  }
}

main(process.argv[2]).catch(error => {
  console.error('Azure mirror failed:', error.code ? `${error.code} (SQL ${error.number || 'n/a'})` : error.message);
  process.exitCode = 1;
});
