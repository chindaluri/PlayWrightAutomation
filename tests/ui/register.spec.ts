/** UI coverage for registration field validation and successful registration. */
import { test, expect } from '../../src/fixtures/test';
import { RegisterPage } from '../../src/pages/register.page';
import { registerErrors, registration, copy } from '../../src/data/shopper';

test.describe('Registration', { tag: '@Web' }, () => {
    // Empty submission must identify every required field.
    test('empty registration names the required fields', async ({ page }) => {
        const register = new RegisterPage(page);
        await register.open();
        await register.submitEmpty();

        expect(await register.fieldErrors()).toEqual([
            registerErrors.firstName,
            registerErrors.email,
            registerErrors.phone,
            registerErrors.password,
            registerErrors.confirm,
        ]);
    });

    // Registration uses a synthetic unique email and verifies the success message.
    test('a new shopper can register', async ({ page }) => {
        const register = new RegisterPage(page);
        await register.open();
        const message = await register.register({
            ...registration,
            email: `lets-shop-${Date.now()}@example.com`,
        });

        expect(message).toBe(copy.registered);
    });
});
