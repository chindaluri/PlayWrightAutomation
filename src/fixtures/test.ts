/**
 * Custom Playwright fixtures shared by UI and API tests.
 * They provide a worker-authenticated session, API client, and page objects.
 */
import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/client';
import { LoginResponse } from '../api/types';
import { env } from '../config/env';
import { DashboardPage } from '../pages/dashboard.page';
import { LoginPage } from '../pages/login.page';

type AuthSession = Pick<LoginResponse, 'token' | 'userId'>;

type WorkerFixtures = {
    authSession: AuthSession;
};

type TestFixtures = {
    apiClient: ApiClient;
    loginPage: LoginPage;
    dashboard: DashboardPage;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
    authSession: [async ({ playwright }, use) => {
        const request = await playwright.request.newContext();
        const client = new ApiClient(request);
        try {
            const session = await client.login();
            await use({ token: session.token, userId: session.userId });
        } finally {
            await request.dispose();
        }
    }, { scope: 'worker' }],

    apiClient: async ({ request }, use) => {
        await use(new ApiClient(request));
    },

    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    dashboard: async ({ context, page, authSession }, use) => {
        await context.addInitScript(token => {
            window.localStorage.setItem('token', token);
        }, authSession.token);
        const dashboard = new DashboardPage(page);
        await page.goto(env.clientURL);
        await dashboard.waitUntilLoaded();
        await use(dashboard);
    },
});

export { expect };
