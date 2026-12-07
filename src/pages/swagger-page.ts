import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export const SWAGGER_URL = "/swagger.html";

/**
 * Page Object for the Swagger API documentation page (`/swagger.html`).
 */
export class SwaggerPage extends BasePage {
  readonly frame: Locator;

  constructor(page: Page) {
    super(page, SWAGGER_URL);
    // No data-testid is exposed for this page, so the frame id is used instead.
    this.frame = page.locator("#swagger-frame");
  }
}
