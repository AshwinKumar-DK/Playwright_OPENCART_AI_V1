import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { join } from 'node:path';
import { Routes } from '../../api/endpoints/route';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Carts API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();
    const cartPayload = {
        userId: 1,
        date: '2020-03-02',
        products: [{ productId: 1, quantity: 2 }],
    };
    const updatedCartPayload = {
        ...cartPayload,
        products: [{ productId: 1, quantity: 5 }],
    };

    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CARTS));

        expect(response.status(), 'Cart list should return status 200').toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts), 'Cart list response should be an array').toBeTruthy();
        expect(carts.length, 'Cart list should contain at least one cart').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const cartId = 1;
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Cart lookup should return status 200').toBe(200);
        const cart = await response.json();
        expect(cart.id, 'Returned cart id should match the requested id').toBe(cartId);
    });

    test('GET - Carts by date range @master @sanity @api', async ({ request }) => {
        const allCartsResponse = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(allCartsResponse.status(), 'Cart list should return status 200 to determine valid dates').toBe(200);
        const allCarts = await allCartsResponse.json();
        expect(allCarts.length, 'Date range test requires at least one existing cart').toBeGreaterThan(0);

        const dates = allCarts.map((cart: { date: string }) => cart.date.slice(0, 10)).sort();
        const startDate = dates[0];
        const endDate = dates[dates.length - 1];
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(startDate))
            .replace('{enddate}', encodeURIComponent(endDate));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Date-filtered carts should return status 200').toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts), 'Date-filtered cart response should be an array').toBeTruthy();
        for (const cart of carts) {
            const cartDate = cart.date.slice(0, 10);
            expect(cartDate >= startDate && cartDate <= endDate, 'Cart date should fall inside the requested date range').toBeTruthy();
        }
    });

    test('GET - Carts by user @master @sanity @api', async ({ request }) => {
        const userId = 1;
        const route = Routes.GET_USER_CART.replace('{userId}', String(userId));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'User cart lookup should return status 200').toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts), 'User cart response should be an array').toBeTruthy();
        for (const cart of carts) {
            expect(cart.userId, 'Every returned cart should belong to the requested user').toBe(userId);
        }
    });

    test('GET - Carts with limit @master @sanity @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Limited cart list should return status 200').toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts), 'Limited cart response should be an array').toBeTruthy();
        expect(carts.length, 'Cart count should match the requested limit').toBe(limit);
    });

    test('GET - Carts sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Ascending cart sort should return status 200').toBe(200);
        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids, 'Cart ids should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Carts sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Descending cart sort should return status 200').toBe(200);
        const carts = await response.json();
        const ids = carts.map((cart: { id: number }) => cart.id);
        expect(ids, 'Cart ids should be in descending order').toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_CART), { data: cartPayload });

        expect(response.status(), 'Cart creation should return status 201').toBe(201);
        const cart = await response.json();
        expect(typeof cart.id, 'Created cart should include a numeric id').toBe('number');
        expect(cart.userId, 'Created cart user id should match the submitted value').toBe(cartPayload.userId);
        expect(cart.products, 'Created cart products should match the submitted value').toEqual(cartPayload.products);
    });

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const cartId = 1;
        const route = Routes.UPDATE_CART.replace('{id}', String(cartId));
        const response = await request.put(apiUrl(route), { data: updatedCartPayload });

        expect(response.status(), 'Cart update should return status 200').toBe(200);
        const cart = await response.json();
        expect(cart.id, 'Updated cart id should match the requested id').toBe(cartId);
        expect(cart.products, 'Updated cart should return the requested product quantity').toEqual(updatedCartPayload.products);
    });

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const cartId = 1;
        const route = Routes.DELETE_CART.replace('{id}', String(cartId));
        const response = await request.delete(apiUrl(route));

        expect(response.status(), 'Cart deletion should return status 200').toBe(200);
    });

    test('GET - Cart response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', '1');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Cart schema request should return status 200').toBe(200);
        const cart = await response.json();
        const schemaPath = join(__dirname, '../../api/schemas/cart_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(cart);

        expect(isValid, `Cart response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - Cart create update delete @master @regression @api', async ({ request }) => {
        const createResponse = await request.post(apiUrl(Routes.CREATE_CART), { data: cartPayload });
        expect(createResponse.status(), 'Workflow cart creation should return status 201').toBe(201);
        const createdCart = await createResponse.json();
        expect(typeof createdCart.id, 'Workflow should capture the created cart id').toBe('number');
        expect(createdCart.userId, 'Workflow cart should retain the submitted user id').toBe(cartPayload.userId);
        expect(createdCart.products, 'Workflow cart should retain the submitted products').toEqual(cartPayload.products);

        const updateRoute = Routes.UPDATE_CART.replace('{id}', String(createdCart.id));
        const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedCartPayload });
        expect(updateResponse.status(), 'Workflow cart update should return status 200').toBe(200);
        const updatedCart = await updateResponse.json();
        expect(updatedCart.id, 'Workflow should update the created cart id').toBe(createdCart.id);
        expect(updatedCart.products, 'Workflow update should return the changed product quantity')
            .toEqual(updatedCartPayload.products);

        const deleteRoute = Routes.DELETE_CART.replace('{id}', String(createdCart.id));
        const deleteResponse = await request.delete(apiUrl(deleteRoute));
        expect(deleteResponse.status(), 'Workflow cart deletion should return status 200').toBe(200);
    });
});
