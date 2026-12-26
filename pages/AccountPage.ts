import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly logoutLink: Locator;
    private readonly successHeading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'My Account', level: 1 });
        this.logoutLink = page.getByRole('link', { name: 'Logout', exact: true }).first();
        this.successHeading = page.getByRole('heading', { name: 'Your Account Has Been Created!' });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies the account page exists
     * @returns Promise<boolean>
     */
    async isMyAccountPageExists(): Promise<boolean> {
        try {
            await this.heading.waitFor({ state: 'visible', timeout: 20000 });
            return true;
        } catch (error) {
            console.log(`Error checking account page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies successful account creation
     * @returns Promise<boolean>
     */
    async isAccountCreatedExists(): Promise<boolean> {
        try {
            await this.successHeading.waitFor({ state: 'visible', timeout: 10000 });
            return true;
        } catch (error) {
            console.log(`Error checking account creation page: ${error}`);
            return false;
        }
    }

    /**
     * Logs out and continues to the home page
     * @returns Promise<void>
     */
    async logout(): Promise<void> {
        await this.logoutLink.click();
        await this.continueLink.click();
    }
}
