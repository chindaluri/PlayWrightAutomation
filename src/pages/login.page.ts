/** Page object for opening the login page and signing in. */
import { Page } from '@playwright/test';
import { env } from '../config/env';
import { BasePage } from './base.page';
import { DashboardPage } from './dashboard.page';
import { dashboardLocators } from './repository/dashboard.locators';
import { loginLocators } from './repository/login.locators';

export class LoginPage extends BasePage {
    private readonly locators: ReturnType<typeof loginLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = loginLocators(page);
    }

    async open(): Promise<void> {
        await this.page.goto(env.clientURL);
        await this.locators.loginButton.waitFor();
    }

    async openOrdersWhileSignedOut(): Promise<void> {
        await this.page.goto(env.ordersUrl);
        await this.locators.loginButton.waitFor();
    }

    async signIn(email: string, password: string): Promise<DashboardPage> {
        await this.submit(email, password);
        const dashboard = new DashboardPage(this.page);
        await dashboard.waitUntilLoaded();
        return dashboard;
    }

    async submitEmpty(): Promise<void> {
        await this.locators.loginButton.click();
    }

    async fieldErrors(): Promise<string[]> {
        await this.locators.fieldErrors.first().waitFor();
        return (await this.locators.fieldErrors.allInnerTexts()).map(text => text.trim());
    }

    async submit(email: string, password: string): Promise<void> {
        await this.locators.email.fill(email);
        await this.locators.password.fill(password);
        await this.locators.loginButton.click();
    }

    async errorText(): Promise<string> {
        await this.locators.alert.waitFor();
        return (await this.locators.alert.innerText()).trim();
    }

    async isOpen(): Promise<boolean> {
        const onLogin = /auth\/login/.test(this.page.url());
        return onLogin && await this.locators.loginButton.isVisible();
    }

    async showsCatalog(): Promise<boolean> {
        return dashboardLocators(this.page).addToCartButtons.first().isVisible();
    }
}
