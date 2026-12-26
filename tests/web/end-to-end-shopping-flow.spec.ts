/**
 * Test Case: End-to-end customer shopping journey
 *
 * Tags: @master @sanity @end-to-end
 *
 * Steps:
 * 1) Register a unique customer
 * 2) Verify registration and log out
 * 3) Log in with new credentials
 * 4) Search and open MacBook
 * 5) Add MacBook to cart and validate cart
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('End-to-end shopping flow @master @sanity @end-to-end', async ({
    homePage,
    registrationPage,
    accountPage,
    loginPage,
    searchResultsPage,
    productPage,
    cartPage,
}) => {
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const uniqueId = `${Date.now()}${RandomDataUtil.getNumber()}`;
    const email = `playwright${uniqueId}@example.com`;
    const password = `Test@${uniqueId}`;
    const product = Helper.getProductDetails();

    await test.step('1) Register a unique customer', async () => {
        await homePage.openRegistration();
        expect(await registrationPage.isRegistrationPageExists()).toBeTruthy();
        await registrationPage.register(firstName, lastName, email, password);
    });

    await test.step('2) Verify registration and log out', async () => {
        expect(await accountPage.isAccountCreatedExists()).toBeTruthy();
        await accountPage.logout();
    });

    await test.step('3) Log in with new credentials', async () => {
        await homePage.openLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
        await loginPage.login(email, password);
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('4) Search and open product', async () => {
        await homePage.searchProduct(product.productName);
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
        await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists(product.productName)).toBeTruthy();
    });

    await test.step('5) Add product and validate cart', async () => {
        await productPage.addToCart(product.productQuantity);
        await productPage.openCart();

        expect(await cartPage.isCartPageExists()).toBeTruthy();
        expect(await cartPage.isProductPresent(product.productName)).toBeTruthy();
        expect(await cartPage.isQuantityPresent(product.productQuantity)).toBeTruthy();
        expect(await cartPage.isPricePresent('$602.00')).toBeTruthy();
        expect(await cartPage.isTotalPresent(product.totalPrice)).toBeTruthy();
    });

    console.log('End-to-end shopping flow completed successfully!');
});
