import { test, expect } from '@fixtures';
import { env } from '@config/env';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('customer can sign in and lands on the account page @smoke', async ({
    page,
    loginPage,
    accountPage,
  }) => {
    await loginPage.login(env.customer.email, env.customer.password);

    await expect(page).toHaveURL(/\/account$/);
    await expect(accountPage.pageTitle).toHaveText('My account');
    await expect(accountPage.header.userMenu).toBeVisible();
    await expect(accountPage.header.signInLink).toBeHidden();
  });

  test('wrong password shows an error and keeps the user on the login page', async ({
    page,
    loginPage,
  }) => {
    await loginPage.login(env.customer.email, 'wrong-password');

    await expect(loginPage.loginError).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('empty form shows required-field validation', async ({ loginPage }) => {
    await loginPage.submitButton.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
  });
});
