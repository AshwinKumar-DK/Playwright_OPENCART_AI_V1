import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly myAccountButton: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.myAccountButton = page.getByRole('button', { name: 'My Account' });
        this.registerLink = page.getByRole('link', { name: 'Register', exact: true });
        this.loginLink = page.getByRole('link', { name: 'Login', exact: true });
        this.searchInput = page.getByPlaceholder('Search');
        this.searchButton = page.locator('#search button');
    }

    /**
     * Opens the registration page
     * @returns Promise<void>
     */
    async openRegistration(): Promise<void> {
        await this.myAccountButton.click();
        await this.registerLink.click();
    }

    /**
     * Opens the login page
     * @returns Promise<void>
     */
    async openLogin(): Promise<void> {
        await this.myAccountButton.click();
        await this.loginLink.click();
    }

    /**
     * Searches for a product
     * @param productName - Product name to search
     * @returns Promise<void>
     */
    async searchProduct(productName: string): Promise<void> {
        await this.page.goto(
            `http://localhost/opencart/upload/index.php?route=product/search&language=en-gb&search=${encodeURIComponent(productName)}`
        );
    }
}
