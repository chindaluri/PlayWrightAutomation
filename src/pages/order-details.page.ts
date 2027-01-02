/** Page object for reading order ID, product, and shipping details. */
import { Page } from '@playwright/test';
import { BasePage } from './base.page';
import { orderDetailsLocators } from './repository/order-details.locators';

export class OrderDetailsPage extends BasePage {
    private readonly locators: ReturnType<typeof orderDetailsLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = orderDetailsLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.orderId.waitFor();
    }

    async displayedOrderId(): Promise<string> {
        const raw = await this.locators.orderId.textContent() ?? '';
        const match = raw.match(/[a-f0-9]{24}/i);
        if (!match) {
            throw new Error(`Order id was not shown on the order details page: ${raw}`);
        }
        return match[0].toLowerCase();
    }

    async showsProduct(productName: string): Promise<boolean> {
        return this.locators.product(productName).isVisible();
    }

    async showsCountry(countryName: string): Promise<boolean> {
        return this.locators.country(countryName).isVisible();
    }
}
