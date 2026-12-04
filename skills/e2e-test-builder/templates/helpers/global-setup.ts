import { execSync } from 'node:child_process';

// Ganti tiga perintah di bawah dengan perintah milik proyek (tanyakan ke user, jangan ditebak).
const MIGRATE = process.env.E2E_MIGRATE_COMMAND ?? '';   // contoh: npx prisma migrate deploy
const SEED = process.env.E2E_SEED_COMMAND ?? '';         // contoh: npm run db:seed

export default async function globalSetup() {
  const url = process.env.TEST_DATABASE_URL ?? '';
  if (!/test/i.test(url)) throw new Error('TEST_DATABASE_URL bukan database tes. Dibatalkan.');
  const env = { ...process.env, DATABASE_URL: url, NODE_ENV: 'test' };
  if (MIGRATE) execSync(MIGRATE, { stdio: 'inherit', env });
  if (SEED) execSync(SEED, { stdio: 'inherit', env });
}
