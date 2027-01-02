/** Page object for product detail, price, and add-to-cart actions. */
import { Page } from '@playwright/test';
import { AppShell } from './base.page';
import { CartPage } from './cart.page';
import { productDetailsLocators } from './repository/product-details.locators';

export class ProductDetailsPage extends AppShell {
    private readonly locators: ReturnType<typeof productDetailsLocators>;

    constructor(page: Page) {
        super(page);
        this.locators = productDetailsLocators(page);
    }

    async waitUntilReady(productName: string): Promise<void> {
        await this.locators.title(productName).waitFor();
    }

    async productName(productName: string): Promise<string> {
        return (await this.locators.title(productName).textContent())?.trim() ?? '';
    }

    async priceText(): Promise<string> {
        return (await this.locators.price.textContent())?.trim() ?? '';
    }

    async addToCart(): Promise<void> {
        const added = this.waitForApi('/api/ecom/user/add-to-cart', 'POST');
        await this.locators.addToCart.click();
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
