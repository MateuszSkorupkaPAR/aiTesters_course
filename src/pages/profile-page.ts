import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export const PROFILE_URL = "/profile.html";

/**
 * Page Object for the profile page (`/profile.html`).
 */
export class ProfilePage extends BasePage {
  readonly profileInformationHeading: Locator;
  readonly updateProfileHeading: Locator;
  readonly dangerZoneHeading: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page, PROFILE_URL);
    // The profile page does not expose data-testid attributes for these elements.
    this.profileInformationHeading = page.getByRole("heading", {
      name: "Profile Information",
    });
    this.updateProfileHeading = page.getByRole("heading", {
      name: "Update Profile",
    });
    this.dangerZoneHeading = page.getByRole("heading", {
      name: "Danger Zone",
    });
    this.logoutButton = page.getByRole("button", { name: "Logout" }).first();
  }

  async logout() {
    await this.logoutButton.click();
  }
}
