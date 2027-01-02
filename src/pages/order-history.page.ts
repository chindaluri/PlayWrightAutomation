/** Page object for viewing and deleting orders from history. */
import { Page } from '@playwright/test';
import { BasePage } from './base.page';
import { OrderDetailsPage } from './order-details.page';
import { orderHistoryLocators } from './repository/order-history.locators';

export class OrderHistoryPage extends BasePage {
    private readonly locators: ReturnType<typeof orderHistoryLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = orderHistoryLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.rows.first().waitFor();
    }

    async headingText(): Promise<string> {
        return (await this.locators.heading.textContent())?.trim() ?? '';
    }

    async view(orderId: string): Promise<OrderDetailsPage> {
        await this.locators.view(orderId).click();
        const details = new OrderDetailsPage(this.page);
        await details.waitUntilReady();
        return details;
    }

    async delete(orderId: string): Promise<string> {
        const deleted = this.waitForApi('delete');
        await this.locators.delete(orderId).click();
        const response = await deleted;
        const body = await response.json() as { message?: string };
        return body.message ?? '';
    }
}
