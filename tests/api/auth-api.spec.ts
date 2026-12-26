import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/route';

dotenv.config();

test.describe('FakeStore Authentication API Tests', () => {
    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const apiUrl = (route: string) => new URL(route, BASE_URL).toString();

    test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
        const usersResponse = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(usersResponse.status(), 'User list request should succeed to provide valid fixture credentials').toBe(200);

        const users = await usersResponse.json();
        expect(Array.isArray(users) && users.length > 0, 'FakeStore should provide at least one login fixture').toBeTruthy();

        const { username, password } = users[0];
        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username, password },
        });

        expect(response.status(), 'Valid credentials should return status 201').toBe(201);

        const body = await response.json();
        expect(typeof body.token, 'Login response should include a token string').toBe('string');
        expect(body.token.length, 'Login token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Login with invalid credentials @master @sanity @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username: 'invalid-user', password: 'invalid-password' },
        });

        expect(response.status(), 'Invalid credentials should return status 401').toBe(401);
        expect(await response.text(), 'Login should return the documented invalid-credentials message')
            .toBe('username or password is incorrect');
    });
});
