/** Page object for order confirmation, CSV control, and history navigation. */
import { Page } from '@playwright/test';
import { AppShell } from './base.page';
import { OrderHistoryPage } from './order-history.page';
import { orderConfirmationLocators } from './repository/order-confirmation.locators';

export class OrderConfirmationPage extends AppShell {
    private readonly locators: ReturnType<typeof orderConfirmationLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = orderConfirmationLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.ready.waitFor();
    }

    async confirmationText(): Promise<string> {
        return (await this.locators.message.textContent())?.trim() ?? '';
    }

    async downloadOrderDetails(): Promise<void> {
        await this.locators.ready.click();
    }

    async readOrderId(): Promise<string> {
        const raw = await this.locators.orderId.textContent();
        const match = raw?.match(/[a-f0-9]{24}/i);
        if (!match) {
            throw new Error(`Order id was not shown on the confirmation page: ${raw}`);
        }
        return match[0].toLowerCase();
    }

    async openOrders(): Promise<OrderHistoryPage> {
        await this.header.orders.click();
        const history = new OrderHistoryPage(this.page);
        await history.waitUntilReady();
        return history;
    }
}
