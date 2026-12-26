import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly productHeading: Locator;
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.productHeading = page.getByRole('heading', { level: 1 });
        this.quantityInput = page.locator('#input-quantity');
        this.addToCartButton = page.locator('#button-cart');
        this.successAlert = page.locator('.alert-success');
    }

    /**
     * Adds the product to the cart
     * @param quantity - Quantity to add
     * @returns Promise<void>
     */
    async addToCart(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
        await this.addToCartButton.click();
        try {
            await this.successAlert.waitFor({ state: 'visible', timeout: 5000 });
        } catch {
            await this.quantityInput.fill(quantity);
            await this.addToCartButton.click();
            await this.successAlert.waitFor({ state: 'visible', timeout: 5000 });
        }
    }

    /**
     * Verifies the product details page exists
     * @param productName - Product name
     * @returns Promise<boolean>
     */
    async isProductPageExists(productName: string): Promise<boolean> {
        try {
            await this.productHeading.filter({ hasText: productName }).waitFor({
                state: 'visible',
                timeout: 10000,
            });
            return true;
        } catch (error) {
            console.log(`Error checking product page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies the product-added success alert
     * @returns Promise<boolean>
     */
    async isSuccessAlertVisible(): Promise<boolean> {
        try {
            return await this.successAlert.isVisible();
        } catch (error) {
            console.log(`Error checking add-to-cart success: ${error}`);
            return false;
        }
    }

    /**
     * Opens the shopping cart
     * @returns Promise<void>
     */
    async openCart(): Promise<void> {
        await this.page.goto('http://localhost/opencart/upload/index.php?route=checkout/cart&language=en-gb');
    }
}
