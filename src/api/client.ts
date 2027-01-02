/**
 * Typed Playwright API client for the Let's Shop REST endpoints.
 * Request URLs and construction live here; specs call methods and own assertions.
 */
import { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../config/env';
import {
    ApiMessage,
    ApiResult,
    AddToCartResponse,
    CartResponse,
    CreateOrderResponse,
    LoginResponse,
    OrderDetailsResponse,
    OrdersResponse,
    ProductDetailsResponse,
    ProductsResponse,
} from './types';

type CreateOrderBody = Omit<CreateOrderResponse, 'orderId'>;

export class ApiClient {
    constructor(private readonly request: APIRequestContext) {}

    /** Signs in with the configured shopper or supplied credentials. */
    login(email = env.email, password = env.password): Promise<LoginResponse> {
        return this.requireStatus<LoginResponse>(this.postLogin(email, password), 200);
    }

    /** Attempts login without throwing so negative API tests can assert status/body. */
    attemptLogin(email: string, password: string): Promise<ApiResult<ApiMessage>> {
        return this.read<ApiMessage>(this.postLogin(email, password));
    }

    /** Returns the catalog and throws if the API does not return HTTP 200. */
    getProducts(token: string): Promise<ProductsResponse> {
        return this.requireStatus<ProductsResponse>(
            this.request.post(this.url('/api/ecom/product/get-all-products'), {
                headers: this.authHeaders(token),
                data: {},
            }),
            200,
        );
    }

    attemptGetProducts(token?: string): Promise<ApiResult<ApiMessage>> {
        return this.read<ApiMessage>(
            this.request.post(this.url('/api/ecom/product/get-all-products'), {
                headers: token ? this.authHeaders(token) : { 'Content-Type': 'application/json' },
                data: {},
            }),
        );
    }

    /** Returns details for one product selected by its API identifier. */
    getProductDetails(token: string, productId: string): Promise<ProductDetailsResponse> {
        return this.requireStatus<ProductDetailsResponse>(
            this.request.get(this.url(`/api/ecom/product/get-product-detail/${encodeURIComponent(productId)}`), {
                headers: this.authHeaders(token),
            }),
            200,
        );
    }

    /** Creates an order and exposes the returned order ID separately. */
    async createOrder(token: string, productId: string, country: string): Promise<CreateOrderResponse> {
        const body = await this.requireStatus<CreateOrderBody>(this.postOrder(token, productId, country), 201);
        const orderId = body.orders[0];
        if (!orderId) {
            throw new Error('POST /api/ecom/order/create-order returned 201 without an order id');
        }
        return { ...body, orderId };
    }

    /** Attempts order creation without throwing for negative contract tests. */
    attemptCreateOrder(token: string | undefined, productId: string, country: string): Promise<ApiResult<ApiMessage>> {
        return this.read<ApiMessage>(this.postOrder(token, productId, country));
    }

    /** Reads the shopper's server-side cart. */
    getCart(token: string, userId: string): Promise<CartResponse> {
        return this.requireStatus<CartResponse>(
            this.request.get(this.url(`/api/ecom/user/get-cart-products/${userId}`), {
                headers: this.authHeaders(token),
            }),
            200,
        );
    }

    /** Adds a catalog product to the shopper's server-side cart. */
    addToCart(token: string, userId: string, productId: string, productName: string): Promise<AddToCartResponse> {
        return this.requireStatus<AddToCartResponse>(
            this.request.post(this.url('/api/ecom/user/add-to-cart'), {
                headers: this.authHeaders(token),
                data: { _id: userId, product: { _id: productId, productName } },
            }),
            200,
        );
    }

    /** Reads the customer's order history. */
    getOrdersForCustomer(token: string, userId: string): Promise<OrdersResponse> {
        return this.requireStatus<OrdersResponse>(
            this.request.get(this.url(`/api/ecom/order/get-orders-for-customer/${userId}`), {
                headers: this.authHeaders(token),
            }),
            200,
        );
    }

    /** Reads details for a specific order ID. */
    getOrderDetails(token: string, orderId: string): Promise<OrderDetailsResponse> {
        return this.requireStatus<OrderDetailsResponse>(
            this.request.get(this.url(`/api/ecom/order/get-orders-details?id=${encodeURIComponent(orderId)}`), {
                headers: this.authHeaders(token),
            }),
            200,
        );
    }

    private postLogin(email: string, password: string): Promise<APIResponse> {
        return this.request.post(this.url('/api/ecom/auth/login'), {
            data: { userEmail: email, userPassword: password },
        });
    }

    private postOrder(token: string | undefined, productId: string, country: string): Promise<APIResponse> {
        return this.request.post(this.url('/api/ecom/order/create-order'), {
            headers: token ? this.authHeaders(token) : { 'Content-Type': 'application/json' },
            data: { orders: [{ country, productOrderedId: productId }] },
        });
    }

    /** Parses a response and throws for unexpected statuses on happy paths. */
    private async requireStatus<T>(pending: Promise<APIResponse>, expected: number): Promise<T> {
        const response = await pending;
        const result = await this.parse<T>(response);
        if (result.status !== expected) {
            const detail = JSON.stringify(result.body).slice(0, 500);
            throw new Error(`${this.label(response)} expected ${expected} but received ${result.status}: ${detail}`);
        }
        return result.body;
    }

    /** Parses a response without throwing so negative tests can inspect it. */
    private async read<T>(pending: Promise<APIResponse>): Promise<ApiResult<T>> {
        const response = await pending;
        return this.parse<T>(response);
    }

    private async parse<T>(response: APIResponse): Promise<ApiResult<T>> {
        const text = await response.text();
        if (!text) {
            return { status: response.status(), body: {} as T };
        }
        try {
            return { status: response.status(), body: JSON.parse(text) as T };
        } catch {
            throw new Error(`${this.label(response)} returned non-JSON (${response.status()})`);
        }
    }

    private label(response: APIResponse): string {
        return response.url();
    }

    private url(pathname: string): string {
        return `${env.apiURL}${pathname}`;
    }

    private authHeaders(token: string): Record<string, string> {
        return {
            Authorization: token,
            'Content-Type': 'application/json',
        };
    }
}
