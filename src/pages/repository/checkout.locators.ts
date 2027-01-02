/** Accessible locators for checkout controls and messages. */
import { Page } from '@playwright/test';

function countryPattern(countryName: string): RegExp {
    const escaped = countryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}$`);
}

export function checkoutLocators(page: Page) {
    return {
        country: page.getByRole('textbox', { name: 'Select Country' }),
        countryOption(countryName: string) {
            return page.getByRole('button', { name: countryPattern(countryName) });
        },
        email: page.getByText('Shipping Information', { exact: true }).locator('..').getByRole('textbox').first(),
        coupon: page.getByText('Apply Coupon', { exact: true }).locator('..').getByRole('textbox'),
        applyCoupon: page.getByRole('button', { name: 'Apply Coupon' }),
        couponError: page.getByText('* Invalid Coupon'),
        placeOrder: page.getByText('Place Order', { exact: true }),
    };
}
