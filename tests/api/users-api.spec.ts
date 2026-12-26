import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { join } from 'node:path';
import { Routes } from '../../api/endpoints/route';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Users API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();
    const userPayload = {
        email: 'playwright.api@example.com',
        username: 'playwright-api-user',
        password: 'TestPassword123',
        name: { firstname: 'Playwright', lastname: 'API' },
        address: {
            city: 'Test City',
            street: 'Test Street',
            number: 1,
            zipcode: '00000',
            geolocation: { lat: '0', long: '0' },
        },
        phone: '555-0100',
    };
    const updatedUserPayload = {
        ...userPayload,
        username: 'updated-playwright-api-user',
    };

    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_USERS));

        expect(response.status(), 'User list should return status 200').toBe(200);
        const users = await response.json();
        expect(Array.isArray(users), 'User list response should be an array').toBeTruthy();
        expect(users.length, 'User list should contain at least one user').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const userId = 1;
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'User lookup should return status 200').toBe(200);
        const user = await response.json();
        expect(user.id, 'Returned user id should match the requested id').toBe(userId);
    });

    test('GET - Users with limit @master @sanity @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Limited user list should return status 200').toBe(200);
        const users = await response.json();
        expect(Array.isArray(users), 'Limited user response should be an array').toBeTruthy();
        expect(users.length, 'User count should match the requested limit').toBe(limit);
    });

    test('GET - Users sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Ascending user sort should return status 200').toBe(200);
        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids, 'User ids should be in ascending order').toEqual([...ids].sort((a: number, b: number) => a - b));
    });

    test('GET - Users sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'Descending user sort should return status 200').toBe(200);
        const users = await response.json();
        const ids = users.map((user: { id: number }) => user.id);
        expect(ids, 'User ids should be in descending order').toEqual([...ids].sort((a: number, b: number) => b - a));
    });

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_USER), { data: userPayload });

        expect(response.status(), 'User creation should return status 201').toBe(201);
        const user = await response.json();
        expect(typeof user.id, 'Created user should include a numeric id').toBe('number');
    });

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const userId = 1;
        const route = Routes.UPDATE_USER.replace('{id}', String(userId));
        const response = await request.put(apiUrl(route), { data: updatedUserPayload });

        expect(response.status(), 'User update should return status 200').toBe(200);
        const user = await response.json();
        expect(user.username, 'Updated username should match the submitted value').toBe(updatedUserPayload.username);
        expect(user.email, 'Updated email should match the submitted value').toBe(updatedUserPayload.email);
    });

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const userId = 1;
        const route = Routes.DELETE_USER.replace('{id}', String(userId));
        const response = await request.delete(apiUrl(route));

        expect(response.status(), 'User deletion should return status 200').toBe(200);
    });

    test('GET - User response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', '1');
        const response = await request.get(apiUrl(route));

        expect(response.status(), 'User schema request should return status 200').toBe(200);
        const user = await response.json();
        const schemaPath = join(__dirname, '../../api/schemas/user_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validate = ajv.compile(schema);
        const isValid = validate(user);

        expect(isValid, `User response schema mismatch: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    test('WORKFLOW - User create update delete @master @regression @api', async ({ request }) => {
        const createResponse = await request.post(apiUrl(Routes.CREATE_USER), { data: userPayload });
        expect(createResponse.status(), 'Workflow user creation should return status 201').toBe(201);
        const createdUser = await createResponse.json();
        expect(typeof createdUser.id, 'Workflow should capture the created user id').toBe('number');

        const updateRoute = Routes.UPDATE_USER.replace('{id}', String(createdUser.id));
        const updateResponse = await request.put(apiUrl(updateRoute), { data: updatedUserPayload });
        expect(updateResponse.status(), 'Workflow user update should return status 200').toBe(200);
        const updatedUser = await updateResponse.json();
        expect(updatedUser.username, 'Workflow update should return the submitted username').toBe(updatedUserPayload.username);

        const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdUser.id));
        const deleteResponse = await request.delete(apiUrl(deleteRoute));
        expect(deleteResponse.status(), 'Workflow user deletion should return status 200').toBe(200);
    });
});
