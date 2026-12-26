import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly cartTable: Locator;
    private readonly totalsTable: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Shopping Cart' });
        this.cartTable = page.locator('#shopping-cart');
        this.totalsTable = page.locator('#cart table.table-sm.table-bordered');
    }

    /**
     * Verifies the cart page exists
     * @returns Promise<boolean>
     */
    async isCartPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking cart page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies cart product name
     * @param productName - Product name
     * @returns Promise<boolean>
     */
    async isProductPresent(productName: string): Promise<boolean> {
        await this.page.getByRole('link', { name: productName, exact: true }).first().waitFor({ state: 'visible', timeout: 10000 });
        return true;
    }

    /**
     * Verifies cart quantity
     * @param quantity - Quantity
     * @returns Promise<boolean>
     */
    async isQuantityPresent(quantity: string): Promise<boolean> {
        await this.cartTable.locator('input[name^="quantity"]').first().waitFor({ state: 'visible', timeout: 10000 });
        return await this.cartTable.locator('input[name^="quantity"]').evaluateAll(
            (inputs, expected) => inputs.some((input) => (input as HTMLInputElement).value === expected),
            quantity
        );
    }

    /**
     * Verifies cart product unit price
     * @param price - Product unit price
     * @returns Promise<boolean>
     */
    async isPricePresent(price: string): Promise<boolean> {
        const text = await this.cartTable.textContent();
        return text?.includes(price) ?? false;
    }

    /**
     * Verifies cart total
     * @param total - Expected cart total
     * @returns Promise<boolean>
     */
    async isTotalPresent(total: string): Promise<boolean> {
        const text = await this.totalsTable.textContent();
        return text?.includes(total) ?? false;
    }
}
