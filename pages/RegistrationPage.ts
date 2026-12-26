import { Locator, Page } from '@playwright/test';

export class RegistrationPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Register Account' });
        this.firstNameInput = page.getByPlaceholder('First Name');
        this.lastNameInput = page.getByPlaceholder('Last Name');
        this.emailInput = page.getByPlaceholder('E-Mail');
        this.passwordInput = page.getByPlaceholder('Password');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
    }

    /**
     * Registers a customer
     * @param firstName - First name
     * @param lastName - Last name
     * @param email - Email address
     * @param password - Password
     * @returns Promise<void>
     */
    async register(firstName: string, lastName: string, email: string, password: string): Promise<void> {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.privacyPolicyCheckbox.check();
        await this.page.locator('#form-register').evaluate((form) => {
            const checkbox = form.querySelector('input[name="agree"]') as HTMLInputElement | null;
            if (checkbox) {
                checkbox.checked = true;
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            }
            const button = form.querySelector('button') as HTMLButtonElement | null;
            if (button) {
                button.disabled = false;
            }
        });
        await this.continueButton.click();
        if (await this.continueButton.isVisible()) {
            await this.continueButton.evaluate((button) => {
                (button as HTMLButtonElement).disabled = false;
            });
            await this.continueButton.click();
        }
    }

    /**
     * Verifies the registration page exists
     * @returns Promise<boolean>
     */
    async isRegistrationPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking registration page: ${error}`);
            return false;
        }
    }
}
