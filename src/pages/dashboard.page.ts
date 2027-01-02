/** Page object for catalog browsing, filtering, cart actions, and product navigation. */
import { Page } from '@playwright/test';
import { AppShell } from './base.page';
import { CartPage } from './cart.page';
import { ProductDetailsPage } from './product-details.page';
import { dashboardLocators } from './repository/dashboard.locators';

export class DashboardPage extends AppShell {
    private readonly locators: ReturnType<typeof dashboardLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = dashboardLocators(page);
    }

    async waitUntilLoaded(): Promise<void> {
        await this.locators.addToCartButtons.first().waitFor();
    }

    async showsProduct(productName: string): Promise<boolean> {
        return this.locators.product(productName).first().isVisible();
    }

    async showsViewAction(productName: string): Promise<boolean> {
        return this.locators.view(productName).isVisible();
    }

    async showsAddToCartAction(productName: string): Promise<boolean> {
        return this.locators.addToCart(productName).isVisible();
    }

    async selectCategory(name: string): Promise<void> {
        await this.locators.category(name).check();
    }

    async categoryChecked(name: string): Promise<boolean> {
        return this.locators.category(name).isChecked();
    }

    async resultCountText(): Promise<string> {
        return (await this.locators.results.textContent())?.trim() ?? '';
    }

    async openProduct(productName: string): Promise<ProductDetailsPage> {
        await this.locators.view(productName).click();
        const details = new ProductDetailsPage(this.page);
        await details.waitUntilReady(productName);
        return details;
    }

    async addToCart(productName: string): Promise<void> {
        const button = this.locators.addToCart(productName);
        await button.waitFor();
        const added = this.waitForApi('/api/ecom/user/add-to-cart', 'POST');
        await button.click();
        const response = await added;
        if (!response.ok()) {
            throw new Error(`Add to cart failed (${response.status()})`);
        }
        await this.locators.addedToCart.waitFor();
    }

    async addedToCartMessage(): Promise<string> {
        return (await this.locators.addedToCart.innerText()).trim();
    }

    async openCart(): Promise<CartPage> {
        const loaded = this.waitForApi('/api/ecom/user/get-cart-products/');
        await this.header.cart.click();
        const response = await loaded;
        if (!response.ok()) {
            throw new Error(`Cart failed to load (${response.status()})`);
        }
        const cart = new CartPage(this.page);
        await cart.waitUntilReady();
        return cart;
    }
}
