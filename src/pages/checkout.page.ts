/** Page object for country selection, coupon entry, and order placement. */
import { Page } from '@playwright/test';
import { AppShell } from './base.page';
import { OrderConfirmationPage } from './order-confirmation.page';
import { checkoutLocators } from './repository/checkout.locators';

export class CheckoutPage extends AppShell {
    private readonly locators: ReturnType<typeof checkoutLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = checkoutLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.country.waitFor();
    }

    async selectCountry(countryCode: string, countryName: string): Promise<void> {
        await this.locators.country.pressSequentially(countryCode, { delay: 100 });
        await this.locators.countryOption(countryName).click();
    }

    async emailValue(): Promise<string> {
        return this.locators.email.inputValue();
    }

    async applyCoupon(code: string): Promise<string> {
        await this.locators.coupon.fill(code);
        await this.locators.applyCoupon.click();
        await this.locators.couponError.waitFor();
        return (await this.locators.couponError.textContent())?.trim() ?? '';
    }

    async couponValue(): Promise<string> {
        return this.locators.coupon.inputValue();
    }

    async placeOrder(): Promise<OrderConfirmationPage> {
        await this.locators.placeOrder.click();
        const confirmation = new OrderConfirmationPage(this.page);
        await confirmation.waitUntilReady();
        return confirmation;
    }
}
