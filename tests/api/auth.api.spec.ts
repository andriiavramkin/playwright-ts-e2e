import { test, expect } from '@fixtures';
import { env } from '@config/env';

test.describe('Auth API', () => {
  test('valid credentials return a bearer token @smoke', async ({ api }) => {
    const response = await api.loginRaw(env.customer.email, env.customer.password);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token_type).toBe('bearer');
    expect(body.access_token).toEqual(expect.any(String));
    expect(body.expires_in).toBeGreaterThan(0);
  });

  test('token identifies the logged-in customer', async ({ authedApi }) => {
    const user = await authedApi.currentUser();

    expect(user.email).toBe(env.customer.email);
  });

  test('wrong password is rejected with 401', async ({ api }) => {
    const response = await api.loginRaw(env.customer.email, 'wrong-password');

    expect(response.status()).toBe(401);
  });

  test('profile endpoint requires authentication', async ({ api }) => {
    const response = await api.me();

    expect(response.status()).toBe(401);
  });
});
