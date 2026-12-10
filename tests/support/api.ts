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
 *
 * The pages together must hold exactly the total the API reports, which
 * catches products dropped or repeated at a page break. Other people add
 * products to the shared catalogue all day, so if the total itself changed
 * while the pages were being read, the read is repeated (at most 3 times).
 * A mismatch while the total stays the same is a real failure.
 */
export async function fetchAllPages(request: APIRequestContext, path: string): Promise<Product[]> {
  for (let attempt = 1; ; attempt++) {
    const first = await getPage(request, path, 1);
    const otherPageNumbers = Array.from({ length: Math.max(0, first.last_page - 1) }, (_, i) => i + 2);
    const others = await Promise.all(otherPageNumbers.map((n) => getPage(request, path, n)));
    const items = [first, ...others].flatMap((page) => page.data);
    if (items.length === first.total) return items;

    const totalNow = (await getPage(request, path, 1)).total;
    const catalogueChanged = totalNow !== first.total || others.some((page) => page.total !== first.total);
    if (!catalogueChanged || attempt === 3) {
      expect(items.length, `GET ${path}: items across all pages match the reported total`).toBe(first.total);
    }
  }
}

/** Product names sorted A-Z, so two lists can be compared as sets. */
export const sortedNames = (products: { name: string }[]) =>
  products.map((p) => p.name).sort((a, b) => a.localeCompare(b));

/** Product ids sorted, for comparing two lists as sets when names may repeat. */
export const sortedIds = (products: { id: string }[]) => products.map((p) => p.id).sort();

/** The API returns 9 products per page (API docs), so more than this means a page break. */
export const PAGE_SIZE = 9;

export type Category = { id: string; name: string; sub_categories?: Category[] };

/**
 * The subcategories from /categories/tree, read at run time so no category id
 * is hard-coded. Products belong to subcategories, so these are the ones a
 * shopper filters by.
 */
export async function fetchSubcategories(request: APIRequestContext): Promise<Category[]> {
  const response = await request.get(`${API_URL}/categories/tree`);
  expect(response.status(), 'GET /categories/tree').toBe(200);
  const tree = (await response.json()) as Category[];
  const subcategories = tree.flatMap((parent) => parent.sub_categories ?? []);
  expect(subcategories.length, 'the category tree has subcategories').toBeGreaterThan(0);
  return subcategories;
}

/** True when each price is no lower (asc) or no higher (desc) than the one before it. */
export function pricesInOrder(prices: number[], direction: 'asc' | 'desc'): boolean {
  expect(prices.every((price) => Number.isFinite(price)), 'every price is a number').toBe(true);
  return prices.every((price, i) =>
    i === 0 ? true : direction === 'asc' ? price >= prices[i - 1] : price <= prices[i - 1],
  );
}
