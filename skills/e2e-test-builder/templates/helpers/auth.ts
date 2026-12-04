import { chromium, type FullConfig } from '@playwright/test';

// Login sekali per peran, simpan sesi ke .auth/<peran>.json
// Sesuaikan selector dan akun dengan hasil wawancara. Akun dibaca dari env.
export const ROLES = {
  admin: { email: process.env.E2E_ADMIN_EMAIL!, password: process.env.E2E_ADMIN_PASSWORD! },
  user:  { email: process.env.E2E_USER_EMAIL!,  password: process.env.E2E_USER_PASSWORD! },
};

export async function saveAuthState(baseURL: string) {
  const browser = await chromium.launch();
  for (const [role, cred] of Object.entries(ROLES)) {
    const page = await browser.newPage({ baseURL });
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(cred.email);
    await page.getByLabel(/password|kata sandi/i).fill(cred.password);
    await page.getByRole('button', { name: /login|masuk/i }).click();
    await page.waitForURL((u) => !u.pathname.includes('/login'));
    await page.context().storageState({ path: `.auth/${role}.json` });
    await page.close();
  }
  await browser.close();
}
