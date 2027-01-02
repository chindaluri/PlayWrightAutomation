/** Page object for shopper registration and its validation messages. */
import { Page } from '@playwright/test';
import { env } from '../config/env';
import { BasePage } from './base.page';
import { registerLocators } from './repository/register.locators';

type RegisterInput = {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    occupation: string;
    gender: string;
    password: string;
};

export class RegisterPage extends BasePage {
    private readonly locators: ReturnType<typeof registerLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = registerLocators(page);
    }

    async open(): Promise<void> {
        await this.page.goto(`${env.clientURL}/#/auth/register`);
        await this.locators.registerButton.waitFor();
    }

    async submitEmpty(): Promise<void> {
        await this.locators.registerButton.click();
    }

    async fieldErrors(): Promise<string[]> {
        await this.locators.fieldErrors.first().waitFor();
        return (await this.locators.fieldErrors.allInnerTexts()).map(text => text.trim());
    }

    async register(input: RegisterInput): Promise<string> {
        await this.locators.firstName.fill(input.firstName);
        await this.locators.lastName.fill(input.lastName);
        await this.locators.email.fill(input.email);
        await this.locators.phone.fill(input.phone);
        await this.locators.occupation.selectOption(input.occupation);
        await this.locators.gender(input.gender).check();
        await this.locators.password.fill(input.password);
        await this.locators.confirmPassword.fill(input.password);
        await this.locators.age.check();
        const registered = this.waitForApi('/api/ecom/auth/register', 'POST');
        await this.locators.registerButton.click();
        const response = await registered;
        const body = await response.json() as { message?: string };
        return body.message ?? '';
    }
}
