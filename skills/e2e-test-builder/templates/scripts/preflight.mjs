#!/usr/bin/env node
// Preflight port dan identitas server untuk E2E. Tanpa dependensi (Node 18+).
// Pakai:
//   node scripts/preflight.mjs before   -> cek semua port kosong
//   node scripts/preflight.mjs verify   -> cek server di E2E_BASE_URL benar-benar aplikasi ini
import net from 'node:net';
import fs from 'node:fs';

// Baca .env.test sederhana (opsional)
for (const f of ['.env.test', 'tests/e2e/.env.test']) {
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
    }
    break;
  }
}

const PORTS = {
  app: Number(process.env.E2E_APP_PORT ?? 3100),
  api: process.env.E2E_API_PORT ? Number(process.env.E2E_API_PORT) : null,
  db: process.env.E2E_DB_PORT ? Number(process.env.E2E_DB_PORT) : null,
  mock: process.env.E2E_MOCK_PORT ? Number(process.env.E2E_MOCK_PORT) : null,
};
const HOSTS = ['127.0.0.1', '::1'];
const mode = process.argv[2] ?? 'before';

const isListening = (port, host) =>
  new Promise((resolve) => {
    const s = net.connect({ port, host, timeout: 800 });
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('timeout', () => { s.destroy(); resolve(false); });
    s.once('error', () => resolve(false));
  });

async function nextFree(start) {
  for (let p = start + 1; p < start + 100; p++) {
    const used = (await Promise.all(HOSTS.map((h) => isListening(p, h)))).some(Boolean);
    if (!used) return p;
  }
  return null;
}

async function before() {
  let bad = 0;
  for (const [name, port] of Object.entries(PORTS)) {
    if (!port) continue;
    const used = [];
    for (const h of HOSTS) if (await isListening(port, h)) used.push(h);
    if (used.length) {
      bad++;
      const alt = await nextFree(port);
      console.error(`X Port ${port} (${name}) SUDAH DIPAKAI di ${used.join(', ')}.`);
      console.error(`  Cek pemakai: docker ps | lsof -i :${port} (mac/linux) | netstat -ano | findstr :${port} (windows)`);
      if (alt) console.error(`  Saran port kosong: ${alt} (ubah E2E_${name.toUpperCase()}_PORT di .env.test)`);
    } else {
      console.log(`OK Port ${port} (${name}) kosong.`);
    }
  }
  process.exit(bad ? 1 : 0);
}

async function verify() {
  const base = process.env.E2E_BASE_URL ?? `http://localhost:${PORTS.app}`;
  const expected = process.env.E2E_APP_ID;          // mis. ruang-tumbuh
  const healthPath = process.env.E2E_HEALTH_PATH ?? '/api/health';
  if (!expected) {
    console.error('X E2E_APP_ID belum diisi di .env.test (nama aplikasi yang diharapkan).');
    process.exit(2);
  }
  try {
    const res = await fetch(base + healthPath);
    const body = await res.text();
    if (res.ok && body.includes(expected)) {
      console.log(`OK Server di ${base} adalah "${expected}".`);
      return process.exit(0);
    }
    console.error(`X Server di ${base} menjawab, tetapi BUKAN "${expected}" (status ${res.status}).`);
  } catch (e) {
    console.error(`X Tidak bisa menghubungi ${base}${healthPath}: ${e.message}`);
  }
  console.error('  Kemungkinan: port bentrok dengan proses/kontainer lain, atau server lama masih hidup.');
  process.exit(1);
}

mode === 'verify' ? verify() : before();
