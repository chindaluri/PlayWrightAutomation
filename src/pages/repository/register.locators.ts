/** Accessible locators for registration fields and validation messages. */
import { Page } from '@playwright/test';

export function registerLocators(page: Page) {
    return {
        firstName: page.getByRole('textbox', { name: 'First Name' }),
        lastName: page.getByRole('textbox', { name: 'Last Name' }),
        email: page.getByRole('textbox', { name: 'email@example.com' }),
        phone: page.getByRole('textbox', { name: 'enter your number' }),
        occupation: page.getByRole('combobox'),
        gender(name: string) {
            return page.getByRole('radio', { name, exact: true });
        },
        password: page.getByRole('textbox', { name: 'Passsword' }),
        confirmPassword: page.getByPlaceholder('Confirm Passsword'),
        age: page.getByRole('checkbox'),
        registerButton: page.getByRole('button', { name: 'Register' }),
        fieldErrors: page.locator('.invalid-feedback'),
    };
}
