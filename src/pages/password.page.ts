/** Page object for the new-password form validation flow. */
import { Page } from '@playwright/test';
import { env } from '../config/env';
import { BasePage } from './base.page';
import { passwordLocators } from './repository/password.locators';

export class PasswordPage extends BasePage {
    private readonly locators: ReturnType<typeof passwordLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = passwordLocators(page);
    }

    async open(): Promise<void> {
        await this.page.goto(`${env.clientURL}/#/auth/password-new`);
        await this.locators.save.waitFor();
    }

    async submitEmpty(): Promise<void> {
        await this.locators.save.click();
    }

    async fieldErrors(): Promise<string[]> {
        await this.locators.fieldErrors.first().waitFor();
        return (await this.locators.fieldErrors.allInnerTexts()).map(text => text.trim());
    }
}
