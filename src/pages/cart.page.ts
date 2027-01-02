/** Page object for viewing cart contents and continuing to checkout. */
import { Page } from '@playwright/test';
import { AppShell } from './base.page';
import { CheckoutPage } from './checkout.page';
import { cartLocators } from './repository/cart.locators';

export class CartPage extends AppShell {
    private readonly locators: ReturnType<typeof cartLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = cartLocators(page);
    }

    async waitUntilReady(): Promise<void> {
        await this.locators.title.waitFor();
    }

    async showsProduct(productName: string): Promise<boolean> {
        return this.locators.product(productName).isVisible();
    }

    async checkout(): Promise<CheckoutPage> {
        await this.locators.checkout.click();
        const checkout = new CheckoutPage(this.page);
        await checkout.waitUntilReady();
        return checkout;
    }
}
