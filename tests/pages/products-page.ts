import { expect, Locator, Page, Response } from '@playwright/test';

// The product list itself (not /products/search or /products/{id}).
const PRODUCT_LIST = /\/products(\?|$)/;
const SEARCH = /\/products\/search/;

/**
 * The Toolshop home page, where shoppers search, filter and sort products.
 * Locators use roles and accessible names, as the page exposes them.
 * Waits are based on the API response and the rendered list, never on a fixed time.
 */
export class ProductsPage {
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly sortSelect: Locator;
  readonly productNames: Locator;

  constructor(private readonly page: Page) {
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.sortSelect = page.getByRole('combobox', { name: 'sort' });
    // Each product card shows its name as a level-5 heading.
    this.productNames = page.getByRole('heading', { level: 5 });
  }

  async goto() {
    const listLoaded = this.waitForProductList(PRODUCT_LIST);
    await this.page.goto('/');
    await this.expectListToMatch(await listLoaded);
  }

  /** Searches for a term and waits until the results from that search are shown. */
  async search(term: string) {
    await this.searchBox.fill(term);
    const results = this.waitForProductList(SEARCH);
    await this.searchButton.click();
    await this.expectListToMatch(await results);
    await expect(this.page.getByText(`Searched for: ${term}`)).toBeVisible();
  }

  /** Chooses a sort option by its visible label and waits for the re-sorted list. */
  async sortBy(label: string) {
    // Sorting asks for the plain product list (the sort is sent in the request body).
    const results = this.waitForProductList(PRODUCT_LIST);
    await this.sortSelect.selectOption({ label });
    await this.expectListToMatch(await results);
  }

  /** Prices as numbers, in the order shown. Each product card is a link holding its name heading. */
  async prices(): Promise<number[]> {
    const cards = this.page.getByRole('link').filter({ has: this.productNames });
    const texts = await cards.getByText(/^\$\d+(\.\d+)?$/).allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  async names(): Promise<string[]> {
    return (await this.productNames.allInnerTexts()).map((name) => name.trim());
  }

  // The page sends its product requests with the HTTP QUERY method, so match on the URL
  // and skip the browser's CORS preflight (OPTIONS).
  private waitForProductList(url: RegExp) {
    return this.page.waitForResponse(
      (r) => url.test(r.url()) && r.request().method() !== 'OPTIONS',
    );
  }

  // The list is shown once the page has drawn the first product from the response.
  private async expectListToMatch(response: Response) {
    expect(response.status(), `${response.request().method()} ${response.url()}`).toBe(200);
    const body = (await response.json()) as { data: { name: string }[] };
    if (body.data.length === 0) {
      await expect(this.productNames).toHaveCount(0);
      return;
    }
    await expect(this.productNames.first()).toHaveText(body.data[0].name.trim());
    await expect(this.productNames).toHaveCount(body.data.length);
  }
}
