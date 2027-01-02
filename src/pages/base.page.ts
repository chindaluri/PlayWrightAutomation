/**
 * Shared page-object foundation for Playwright interactions.
 * BasePage provides response waiting; AppShell adds common header behavior.
 */
import { Page, Response } from '@playwright/test';
import { headerLocators } from './repository/header.locators';
import { loginLocators } from './repository/login.locators';

export abstract class BasePage {
    constructor(protected readonly page: Page) {}

    protected waitForApi(urlPart: string, method?: string): Promise<Response> {
        return this.page.waitForResponse(response => {
            const methodMatches = method ? response.request().method() === method : true;
            return methodMatches && response.url().includes(urlPart);
        });
    }
}

export abstract class AppShell extends BasePage {
    protected readonly header: ReturnType<typeof headerLocators>;

    constructor(page: Page) {
        super(page);
        this.header = headerLocators(page);
    }

    async signOut(): Promise<void> {
        await this.header.signOut.click();
        await loginLocators(this.page).loginButton.waitFor();
    }

    async isSignedIn(): Promise<boolean> {
        return this.header.orders.isVisible();
    }
}
