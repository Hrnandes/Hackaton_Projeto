import { expect, test } from '@playwright/test';

test('carrega login e shell do dashboard', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /entrar/i })).toBeVisible();
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
});
