import { APIRequestContext, expect } from '@playwright/test';

// The API's address. CI has no .env file, so fall back to the public API.
export const API_URL = process.env.TOOLSHOP_API_URL ?? 'https://api.practicesoftwaretesting.com';

export type Product = {
  id: string;
  name: string;
  price: number;
  category?: { id: string; name: string };
};

type ListPage = { data: Product[]; current_page: number; last_page: number; total: number };

async function getPage(request: APIRequestContext, path: string, page: number): Promise<ListPage> {
  const separator = path.includes('?') ? '&' : '?';
  const response = await request.get(`${API_URL}${path}${separator}page=${page}`);
  expect(response.status(), `GET ${path} page ${page}`).toBe(200);
  const body = (await response.json()) as ListPage;
  expect(Array.isArray(body.data), `GET ${path} page ${page} returns a data list`).toBe(true);
  expect(Number.isInteger(body.last_page), `GET ${path} returns last_page`).toBe(true);
  return body;
}

/**
 * Reads every page of a list endpoint and returns all the items.
 * The catalogue changes during the week, so tests work out their expected
 * results from this at run time instead of hard-coding counts or ids.
 * Page 1 says how many pages there are; the rest are fetched in parallel,
 * which keeps the test short when the shared API is slow.
 */
export async function fetchAllPages(request: APIRequestContext, path: string): Promise<Product[]> {
  const first = await getPage(request, path, 1);
  const otherPageNumbers = Array.from({ length: first.last_page - 1 }, (_, i) => i + 2);
  const others = await Promise.all(otherPageNumbers.map((n) => getPage(request, path, n)));
  return [first, ...others].flatMap((page) => page.data);
}

/** Product names sorted A-Z, so two lists can be compared as sets. */
export const sortedNames = (products: { name: string }[]) =>
  products.map((p) => p.name).sort((a, b) => a.localeCompare(b));
