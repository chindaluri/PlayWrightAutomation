import { test, expect } from '../../src/fixtures/test';
import { PasswordPage } from '../../src/pages/password.page';
import { passwordErrors } from '../../src/data/shopper';

test.describe('New password', { tag: '@Web' }, () => {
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
