import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { env } from '@config/env';
import type { Cart, LoginResponse, Paginated, Product, User } from './types';

/**
 * Thin typed wrapper around the Toolshop REST API.
 * Raw methods return the APIResponse (for negative tests);
 * helper methods assert the status and return parsed bodies (for test data setup).
 */
export class ApiClient {
  private token?: string;

  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string = env.apiUrl,
  ) {}

  private url(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  private headers(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  // ---- Auth ----
  async loginRaw(email: string, password: string): Promise<APIResponse> {
    return this.request.post(this.url('/users/login'), { data: { email, password } });
  }

  async login(email = env.customer.email, password = env.customer.password): Promise<string> {
    const response = await this.loginRaw(email, password);
    expect(response.status(), 'login should succeed').toBe(200);
    const body = (await response.json()) as LoginResponse;
    this.token = body.access_token;
    return body.access_token;
  }

  async me(): Promise<APIResponse> {
    return this.request.get(this.url('/users/me'), { headers: this.headers() });
  }

  async currentUser(): Promise<User> {
    const response = await this.me();
    expect(response.status()).toBe(200);
    return (await response.json()) as User;
  }

  // ---- Products ----
  async listProducts(page = 1): Promise<Paginated<Product>> {
    const response = await this.request.get(this.url('/products'), { params: { page } });
    expect(response.status()).toBe(200);
    return (await response.json()) as Paginated<Product>;
  }

  async getProduct(id: string): Promise<Product> {
    const response = await this.request.get(this.url(`/products/${id}`));
    expect(response.status()).toBe(200);
    return (await response.json()) as Product;
  }

  async getProductRaw(id: string): Promise<APIResponse> {
    return this.request.get(this.url(`/products/${id}`));
  }

  async searchProducts(query: string): Promise<Paginated<Product>> {
    const response = await this.request.get(this.url('/products/search'), { params: { q: query } });
    expect(response.status()).toBe(200);
    return (await response.json()) as Paginated<Product>;
  }

  /** Returns the first product that is in stock and not a rental — handy as test data. */
  async findPurchasableProduct(): Promise<Product> {
    const { data } = await this.listProducts();
    const product = data.find((p) => p.in_stock && !p.is_rental);
    if (!product) throw new Error('No purchasable product found on the first page');
    return product;
  }

  // ---- Carts ----
  async createCart(): Promise<string> {
    const response = await this.request.post(this.url('/carts'));
    expect(response.status()).toBe(201);
    return ((await response.json()) as { id: string }).id;
  }

  async addToCart(cartId: string, productId: string, quantity = 1): Promise<APIResponse> {
    return this.request.post(this.url(`/carts/${cartId}`), {
      data: { product_id: productId, quantity },
    });
  }

  async getCart(cartId: string): Promise<Cart> {
    const response = await this.request.get(this.url(`/carts/${cartId}`));
    expect(response.status()).toBe(200);
    return (await response.json()) as Cart;
  }

  async deleteCart(cartId: string): Promise<void> {
    await this.request.delete(this.url(`/carts/${cartId}`));
  }
}
