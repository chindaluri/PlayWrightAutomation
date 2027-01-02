/** UI coverage for validation on the empty new-password form. */
import { test, expect } from '../../src/fixtures/test';
import { PasswordPage } from '../../src/pages/password.page';
import { passwordErrors } from '../../src/data/shopper';

test.describe('New password', { tag: '@Web' }, () => {
    // The test validates only the empty form; it never submits a real password change.
    test('empty new password names the required fields', async ({ page }) => {
        const password = new PasswordPage(page);
        await password.open();
        await password.submitEmpty();

        expect(await password.fieldErrors()).toEqual([
            passwordErrors.email,
            passwordErrors.password,
            passwordErrors.confirm,
        ]);
    });
});
