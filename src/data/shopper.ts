/** Centralized account, visible copy, catalog, and test-data values. */
import { env } from '../config/env';

export const shopper = {
    email: env.email,
    password: env.password,
    productName: env.defaultProductName,
};

export const catalog = {
    otherProducts: ['ADIDAS ORIGINAL', 'iphone 13 pro'],
    prices: {
        'ADIDAS ORIGINAL': '$ 11500',
        'iphone 13 pro': '$ 55000',
    },
};

export const shipping = {
    countryCode: 'ind',
    countryName: 'India',
};

export const invalid = {
    password: 'wrong-password',
    email: '',
    emptyPassword: '',
    unknownProductId: '000000000000000000000000',
};

export const copy = {
    loginSuccess: 'Login Successfully',
    incorrectPassword: 'Incorrect email or password.',
    emailRequired: 'Email is required',
    uiEmailRequired: '*Email is required',
    uiPasswordRequired: '*Password is required',
    yourOrders: 'Your Orders',
    cartFound: 'Cart Data Found',
    orderPlaced: 'Order Placed Successfully',
    thankYou: 'Thankyou for the order.',
    productAdded: 'Product Added To Cart',
    accessDenied: 'Access denied. No token provided.',
    accessDeniedType: 'Invalid',
    wrongProductId: 'Wrong Product ID',
    registered: 'Registered Successfully',
    ordersDeleted: 'Orders Deleted Successfully',
    invalidCoupon: '* Invalid Coupon',
    showingResults: 'Showing 3 results',
};

export const registration = {
    firstName: 'Lets',
    lastName: 'Shop',
    phone: '9999999999',
    occupation: 'Engineer',
    gender: 'Male',
    password: 'Register-pass-1',
    unknownCoupon: 'no-such-coupon',
};

export const registerErrors = {
    firstName: '*First Name is required',
    email: '*Email is required',
    phone: '*Phone Number is required',
    password: '*Password is required',
    confirm: 'Confirm Password is required',
};

export const passwordErrors = {
    email: '*Email is required',
    password: '*Password is required',
    confirm: '*Confirm Password is required',
};
