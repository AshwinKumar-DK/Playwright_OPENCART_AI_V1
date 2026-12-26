import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Search - MacBook' });
    }

    /**
     * Opens a product by name
     * @param productName - Product name
     * @returns Promise<void>
     */
    async openProduct(productName: string): Promise<void> {
        await this.page.getByRole('link', { name: productName, exact: true }).first().click();
    }

    /**
     * Verifies the product appears in search results
     * @param productName - Product name
     * @returns Promise<boolean>
     */
    async isProductVisible(productName: string): Promise<boolean> {
        try {
            return await this.page.getByRole('link', { name: productName, exact: true }).first().isVisible();
        } catch (error) {
            console.log(`Error checking search result: ${error}`);
            return false;
        }
    }
}
