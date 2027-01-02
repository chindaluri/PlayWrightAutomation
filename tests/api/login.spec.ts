/** API contract coverage for successful and rejected authentication. */
import { test, expect } from '../../src/fixtures/test';
import { copy, invalid, shopper } from '../../src/data/shopper';

test.describe('Authentication API', { tag: '@API' }, () => {
    test('login succeeds for the shopper account', async ({ apiClient }) => {
        const body = await apiClient.login();

        expect(body.message).toBe(copy.loginSuccess);
        expect(body.token.length).toBeGreaterThan(0);
        expect(body.userId.length).toBeGreaterThan(0);
    });

    test('login rejects an incorrect password', async ({ apiClient }) => {
        const result = await apiClient.attemptLogin(shopper.email, invalid.password);

        expect(result.status).toBe(400);
        expect(result.body).toEqual({ message: copy.incorrectPassword });
    });

    test('login requires an email', async ({ apiClient }) => {
        const result = await apiClient.attemptLogin(invalid.email, invalid.emptyPassword);

        expect(result.status).toBe(400);
        expect(result.body).toEqual({ message: copy.emailRequired });
    });
});
