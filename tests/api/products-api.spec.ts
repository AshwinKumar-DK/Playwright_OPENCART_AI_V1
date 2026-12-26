import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { join } from 'node:path';
import { Routes } from '../../api/endpoints/route';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Products API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();
    const productPayload = {
        title: 'Playwright API product',
        price: 19.99,
        description: 'Product created by the API test suite',
        image: 'https://example.com/playwright-api-product.png',
        category: 'electronics',
    };
    const updatedProductPayload = {
        ...productPayload,
        title: 'Updated Playwright API product',
    };

    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));

        expect(response.status(), 'Product list should return status 200').toBe(200);
        const products = await response.json();
        expect(Array.isArray(products), 'Product list response should be an array').toBeTruthy();
        expect(products.length, 'Product list should contain at least one product').toBeGreaterThan(0);

        for (const product of products) {
            expect(typeof product.id, 'Each product should have a numeric id').toBe('number');
            expect(typeof product.title, 'Each product should have a title').toBe('string');
            expect(typeof product.price, 'Each product should have a numeric price').toBe('number');
            expect(typeof product.category, 'Each product should have a category').toBe('string');
            expect(typeof product.image, 'Each product should have an image URL').toBe('string');
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const productId = 1;
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Product lookup should return status 200').toBe(200);
        const product = await response.json();
        expect(product.id, 'Returned product id should match the requested id').toBe(productId);
        expect(typeof product.title, 'Product should include a title').toBe('string');
        expect(typeof product.price, 'Product should include a numeric price').toBe('number');
        expect(typeof product.category, 'Product should include a category').toBe('string');
        expect(typeof product.image, 'Product should include an image URL').toBe('string');
    });

    test('GET - Products with limit @master @sanity @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Limited product list should return status 200').toBe(200);
        const products = await response.json();
        expect(Array.isArray(products), 'Limited product response should be an array').toBeTruthy();
        expect(products.length, 'Product count should match the requested limit').toBe(limit);
    });

    test('GET - Products sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Ascending product sort should return status 200').toBe(200);
        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids, 'Product ids should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Products sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Descending product sort should return status 200').toBe(200);
        const products = await response.json();
        const ids = products.map((product: { id: number }) => product.id);
        expect(ids, 'Product ids should be in descending order').toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CATEGORIES));

        expect(response.status(), 'Category list should return status 200').toBe(200);
        const categories = await response.json();
        expect(Array.isArray(categories), 'Category response should be an array').toBeTruthy();
        expect(categories.length, 'Category list should not be empty').toBeGreaterThan(0);
    });

    test('GET - Products by category @master @sanity @api', async ({ request }) => {
        const category = 'electronics';
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(category));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Category product lookup should return status 200').toBe(200);
        const products = await response.json();
        expect(Array.isArray(products), 'Category product response should be an array').toBeTruthy();
        expect(products.length, 'Selected category should return products').toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category, 'Every returned product should match the requested category').toBe(category);
        }
    });

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_PRODUCT), { data: productPayload });

        expect(response.status(), 'Product creation should return status 201').toBe(201);
        const product = await response.json();
        expect(typeof product.id, 'Created product should include a numeric id').toBe('number');
        expect(product.title, 'Created product title should match the submitted value').toBe(productPayload.title);
        expect(product.price, 'Created product price should match the submitted value').toBe(productPayload.price);
        expect(product.category, 'Created product category should match the submitted value').toBe(productPayload.category);
        expect(product.image, 'Created product image should match the submitted value').toBe(productPayload.image);
    });

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const productId = 1;
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
        const response = await request.put(apiUrl(route), { data: updatedProductPayload });

        expect(response.status(), 'Product update should return status 200').toBe(200);
        const product = await response.json();
        expect(product.id, 'Updated product id should match the requested id').toBe(productId);
        expect(product.title, 'Updated product title should match the submitted value').toBe(updatedProductPayload.title);
        expect(product.price, 'Updated product price should match the submitted value').toBe(updatedProductPayload.price);
    });

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const productId = 1;
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
        const response = await request.delete(apiUrl(route));

        expect(response.status(), 'Product deletion should return status 200').toBe(200);
    });

    test('GET - Product response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', '1');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Product schema request should return status 200').toBe(200);
        const product = await response.json();
        const schemaPath = join(__dirname, '../../api/schemas/product_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(product);

        expect(isValid, `Product response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - Product create update delete @master @regression @api', async ({ request }) => {
        const createResponse = await request.post(apiUrl(Routes.CREATE_PRODUCT), { data: productPayload });
        expect(createResponse.status(), 'Workflow product creation should return status 201').toBe(201);
        const createdProduct = await createResponse.json();
        expect(typeof createdProduct.id, 'Workflow should capture the created product id').toBe('number');

        const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(createdProduct.id));
        const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedProductPayload });
        expect(updateResponse.status(), 'Workflow product update should return status 200').toBe(200);
        const updatedProduct = await updateResponse.json();
        expect(updatedProduct.id, 'Workflow should update the created product id').toBe(createdProduct.id);
        expect(updatedProduct.title, 'Workflow update should return the submitted title').toBe(updatedProductPayload.title);

        const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdProduct.id));
        const deleteResponse = await request.delete(apiUrl(deleteRoute));
        expect(deleteResponse.status(), 'Workflow product deletion should return status 200').toBe(200);
    });
});
