/** Shared API response shapes used by the typed API client. */
export type LoginResponse = {
    token: string;
    userId: string;
    message: string;
};

export type Product = {
    _id: string;
    productName: string;
    productPrice: number;
};

export type ProductsResponse = {
    data: Product[];
    count: number;
    message: string;
};

export type ProductDetailsResponse = {
    data: Product;
    message: string;
};

export type CreateOrderResponse = {
    orders: string[];
    productOrderId: string[];
    message: string;
    orderId: string;
};

export type OrderDetails = {
    _id: string;
    productName: string;
    country: string;
    orderBy: string;
    productOrderedId: string;
};

export type OrdersResponse = {
    data: OrderDetails[];
    message: string;
};

export type OrderDetailsResponse = {
    data: OrderDetails;
    message: string;
};

export type CartProduct = {
    _id: string;
    productName: string;
};

export type AddToCartResponse = {
    message: string;
};

export type CartResponse = {
    products: CartProduct[];
    count: number;
    message: string;
};

export type ApiMessage = {
    message: string;
    type?: string;
};

export type ApiResult<T> = {
    status: number;
    body: T;
};
