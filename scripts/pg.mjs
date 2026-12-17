#!/usr/bin/env node
// Manage the project-local PostgreSQL instance in .postgres/.
// Binaries live in .postgres/pgsql/bin (fetched by scripts/setup-db.ps1), or point PG_BIN at
// any PostgreSQL bin directory. No Docker, no admin rights, no global install needed.
// Usage: node scripts/pg.mjs <ensure|initdb|start|stop|status>

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWin = process.platform === 'win32';
const exeName = (name) => (isWin ? `${name}.exe` : name);

const platformPkg =
  { win32: 'windows', darwin: 'darwin', linux: 'linux' }[process.platform] +
  '-' +
  process.arch;

const candidateDirs = [
  process.env.PG_BIN,
  path.join(root, '.postgres', 'pgsql', 'bin'),
  path.join(root, 'node_modules', '@embedded-postgres', platformPkg, 'native', 'bin'),
  path.join(root, 'server', 'node_modules', '@embedded-postgres', platformPkg, 'native', 'bin'),
].filter(Boolean);

const binDir = candidateDirs.find((dir) => fs.existsSync(path.join(dir, exeName('pg_ctl'))));
const exe = (name) => path.join(binDir || '', exeName(name));
const dataDir = process.env.PG_DATA_DIR || path.join(root, '.postgres', 'data');
const logFile = path.join(root, '.postgres', 'postgres.log');
const port = process.env.PG_LOCAL_PORT || '5432';
const dbName = process.env.PG_LOCAL_DB || 'PartCycle';
const command = process.argv[2] || 'status';

function readDatabaseUrlFromEnv() {
  try {
    const text = fs.readFileSync(path.join(root, 'server', '.env'), 'utf8');
    const line = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.startsWith('DATABASE_URL='));
    if (!line) return '';
    return line.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
  } catch {
    return '';
  }
}

function run(cmd, args, { capture = false } = {}) {
  const res = spawnSync(cmd, args, {
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
    env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || '' },
  });
  if (res.error) {
    throw new Error(`Could not run ${cmd}: ${res.error.message}`);
  }
  return { status: res.status ?? 1, stdout: res.stdout || '', stderr: res.stderr || '' };
}

function requireBinaries() {
  if (!binDir) {
    console.error('PostgreSQL binaries not found in .postgres/pgsql/bin.');
    console.error('Run "npm run db:setup" once to download them, or set PG_BIN to a PostgreSQL bin directory.');
    process.exit(1);
  }
}

function initdb() {
  requireBinaries();
  if (fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    console.log('PostgreSQL data directory already exists — skipping initdb.');
    return;
  }
  fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  console.log('Initializing local PostgreSQL data directory (trust auth, local only)...');
  const res = run(exe('initdb'), [
    '-D',
    dataDir,
    '-U',
    'postgres',
    '-A',
    'trust',
    '-E',
    'UTF8',
    '--locale=C',
  ]);
  if (res.status !== 0) process.exit(res.status);
}

function isRunning() {
  const res = run(exe('pg_ctl'), ['-D', dataDir, 'status'], { capture: true });
  return res.status === 0;
}

function start() {
  requireBinaries();
  if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    console.error('No database initialized yet. Run: npm run db:setup');
    process.exit(1);
  }
  if (isRunning()) {
    console.log(`PostgreSQL is already running on localhost:${port}.`);
    return;
  }
  const res = run(exe('pg_ctl'), [
    '-D',
    dataDir,
    '-l',
    logFile,
    '-o',
    `-p ${port} -h localhost`,
    '-w',
    'start',
  ]);
  if (res.status !== 0) {
    console.error(`PostgreSQL failed to start. See ${logFile}`);
    process.exit(res.status);
  }
  console.log(`PostgreSQL started on localhost:${port}. Log: ${logFile}`);
}

function stop() {
  requireBinaries();
  if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    console.log('PostgreSQL data directory does not exist — nothing to stop.');
    return;
  }
  const res = run(exe('pg_ctl'), ['-D', dataDir, '-m', 'fast', 'stop']);
  if (res.status !== 0) process.exit(res.status);
}

async function ensureDatabase() {
  const pgLib = path.join(root, 'server', 'node_modules', 'pg', 'lib', 'index.js');
  if (!fs.existsSync(pgLib)) {
    console.error('The "pg" package is missing. Run "npm run install:all" first.');
    process.exit(1);
  }
  const pg = (await import(pathToFileURL(pgLib).href)).default;

  // Prefer the connection in server/.env (user/password/host), but always target the
  // maintenance database when checking/creating the project database.
  let cfg = {
    host: '127.0.0.1',
    port: Number(port),
    user: 'postgres',
    password: process.env.PGPASSWORD || undefined,
    database: 'postgres',
  };
  const dbUrl = readDatabaseUrlFromEnv();
  if (dbUrl) {
    try {
      const u = new URL(dbUrl);
      cfg = {
        host: u.hostname || cfg.host,
        port: Number(u.port) || cfg.port,
        user: decodeURIComponent(u.username) || cfg.user,
        password: u.password ? decodeURIComponent(u.password) : cfg.password,
        database: 'postgres',
      };
    } catch {
      // fall back to local defaults
    }
  }

  const client = new pg.Client(cfg);
  await client.connect();
  try {
    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (rows[0]) {
      console.log(`Database "${dbName}" already exists.`);
    } else {
      const quoted = `"${dbName.replaceAll('"', '""')}"`;
      await client.query(`CREATE DATABASE ${quoted}`);
      console.log(`Database "${dbName}" created.`);
    }
  } finally {
    await client.end();
  }
}

async function main() {
  if (command === 'initdb') {
    initdb();
  } else if (command === 'start') {
    start();
  } else if (command === 'stop') {
    stop();
  } else if (command === 'status') {
    requireBinaries();
    const res = run(exe('pg_ctl'), ['-D', dataDir, 'status'], { capture: true });
    console.log(res.stdout.trim() || res.stderr.trim());
    process.exit(res.status);
  } else if (command === 'ensure') {
    initdb();
    start();
    await ensureDatabase();
  } else {
    console.error('Usage: node scripts/pg.mjs <ensure|initdb|start|stop|status>');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
