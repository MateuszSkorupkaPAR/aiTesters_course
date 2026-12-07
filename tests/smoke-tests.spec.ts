import { expect, test } from "@playwright/test";
import { uniqueEmail } from "../src/helpers/unique-email";
import { createUser } from "../src/models/user-factory";
import { DOCS_URL, DocsPage } from "../src/pages/docs-page";
import { HOME_URL, HomePage } from "../src/pages/home-page";
import { LOGIN_URL, LoginPage } from "../src/pages/login-page";
import { PROFILE_URL, ProfilePage } from "../src/pages/profile-page";
import { REGISTER_URL, RegisterPage } from "../src/pages/register-page";
import { SWAGGER_URL, SwaggerPage } from "../src/pages/swagger-page";

test("has title", { tag: ["@smoke"] }, async ({ page }) => {
  // Arrange
  const homePage = new HomePage(page);

  // Act
  await homePage.goto();

  // Assert
  await expect(page).toHaveTitle(/Rolnopol/);
});

test("login link", { tag: ["@smoke", "@auth"] }, async ({ page }) => {
  // Arrange
  const homePage = new HomePage(page);
  await homePage.goto();

  // Act
  await homePage.clickLoginLink();

  // Assert
  await expect(page).toHaveURL(LOGIN_URL);
  await expect(page).toHaveTitle(/Login - Rolnopol/);
});

test.describe("Login page", () => {
  test(
    "loads and displays the login form",
    { tag: ["@smoke", "@auth"] },
    async ({ page }) => {
      // Arrange
      const loginPage = new LoginPage(page);

      // Act
      await loginPage.goto();

      // Assert
      await expect(page).toHaveTitle(/Login - Rolnopol/);

      await expect(loginPage.container).toBeVisible();
      await expect(loginPage.form).toBeVisible();
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.submitButton).toBeVisible();
      await expect(loginPage.registerLink).toBeVisible();
    },
  );
});

test.describe("Login", () => {
  test(
    "logs in, displays profile sections, and logs out",
    { tag: ["@e2e", "@auth"] },
    async ({ page }) => {
      test.setTimeout(35 * 1000);

      // Arrange
      const user = createUser();
      const loginPage = new LoginPage(page);
      const profilePage = new ProfilePage(page);

      // Act
      await loginPage.goto();
      await loginPage.login(user.email, user.password);

      // Assert successful login and loaded profile sections.
      await expect(page).toHaveURL(PROFILE_URL, { timeout: 30 * 1000 });
      await expect(page).toHaveTitle(/Profile - Rolnopol/);
      await expect(profilePage.profileInformationHeading).toBeVisible({
        timeout: 30 * 1000,
      });
      await expect(profilePage.updateProfileHeading).toBeVisible();
      await expect(profilePage.dangerZoneHeading).toBeVisible();

      // Act
      await profilePage.logout();

      // Assert logout redirects to home.
      await expect(page).toHaveURL(HOME_URL, { timeout: 30 * 1000 });
      await expect(page).toHaveTitle(/Rolnopol/);
    },
  );
});

test.describe("Login page subtitle", () => {
  test(
    "loads and displays the login subtitle",
    { tag: ["@smoke", "@auth"] },
    async ({ page }) => {
      // Arrange
      const expectedSubtitle = "User Login & Account Access";
      const loginPage = new LoginPage(page);

      // Act
      await loginPage.goto();

      // Assert
      await expect(page).toHaveTitle(/Login - Rolnopol/);

      await expect(loginPage.subtitle).toBeVisible();
      await expect(loginPage.subtitle).toHaveText(expectedSubtitle);
    },
  );
});

test.describe("Register page", () => {
  test(
    "loads and displays the registration form",
    { tag: ["@smoke", "@auth"] },
    async ({ page }) => {
      // Arrange
      const registerPage = new RegisterPage(page);

      // Act
      await registerPage.goto();

      // Assert
      await expect(page).toHaveTitle(/Register - Rolnopol/);

      await expect(registerPage.container).toBeVisible();
      await expect(registerPage.form).toBeVisible();
      await expect(registerPage.emailInput).toBeVisible();
      await expect(registerPage.displayNameInput).toBeVisible();
      await expect(registerPage.passwordInput).toBeVisible();
      await expect(registerPage.submitButton).toBeVisible();
      await expect(registerPage.loginLink).toBeVisible();
    },
  );
});

test.describe("Register page subtitle", () => {
  test(
    "loads and displays the registration subtitle",
    { tag: ["@smoke", "@auth"] },
    async ({ page }) => {
      // Arrange
      const expectedSubtitle = "Create Your User Account";
      const registerPage = new RegisterPage(page);

      // Act
      await registerPage.goto();

      // Assert
      await expect(page).toHaveTitle(/Register - Rolnopol/);

      await expect(registerPage.subtitle).toBeVisible();
      await expect(registerPage.subtitle).toHaveText(expectedSubtitle);
    },
  );
});

test.describe("Registration", () => {
  test(
    "registers a new user successfully",
    { tag: ["@smoke", "@auth"] },
    async ({ page }) => {
      // The post-registration redirect can take a while, so extend the test timeout.
      test.setTimeout(35 * 1000);

      // Arrange
      // Unique email avoids clashing with previously registered accounts.
      const email = uniqueEmail();
      const registerPage = new RegisterPage(page);
      await registerPage.goto();

      // Act
      await registerPage.register(email, "TestPass123", "Copilot Tester");

      // Assert
      // A success notification banner confirms the registration succeeded.
      await expect(registerPage.successBanner).toBeVisible();
      await expect(registerPage.successBanner).toContainText(
        "Registration successful!",
      );

      // A successful registration redirects the user to the login page.
      await expect(page).toHaveURL(LOGIN_URL, { timeout: 30 * 1000 });
      await expect(page).toHaveTitle(/Login - Rolnopol/);
    },
  );
});

test.describe("Registration negative scenarios", () => {
  test(
    "rejects an invalid email address",
    { tag: ["@auth"] },
    async ({ page }) => {
      // Arrange
      const registerPage = new RegisterPage(page);
      await registerPage.goto();

      // Act
      await registerPage.register(
        "not-an-email",
        "TestPass123",
        "Copilot Tester",
      );

      // Assert
      await expect(registerPage.emailError).toBeVisible();
      await expect(registerPage.emailError).toHaveText(
        "Please enter a valid email address",
      );

      // The form must not submit while the email is invalid.
      await expect(registerPage.successBanner).not.toBeVisible();
      await expect(page).toHaveURL(REGISTER_URL);
    },
  );

  test(
    "rejects a display name shorter than the minimum length",
    { tag: ["@auth"] },
    async ({ page }) => {
      // Arrange
      const email = uniqueEmail();
      const registerPage = new RegisterPage(page);
      await registerPage.goto();

      // Act
      // The display name field requires a minimum of 3 characters.
      await registerPage.register(email, "TestPass123", "Jo");

      // Assert
      await expect(registerPage.displayNameError).toBeVisible();
      await expect(registerPage.displayNameError).toHaveText(
        "Display name must be at least 3 characters",
      );

      await expect(registerPage.successBanner).not.toBeVisible();
      await expect(page).toHaveURL(REGISTER_URL);
    },
  );

  test(
    "rejects a password shorter than the minimum length",
    { tag: ["@auth"] },
    async ({ page }) => {
      // Arrange
      const email = uniqueEmail();
      const registerPage = new RegisterPage(page);
      await registerPage.goto();

      // Act
      // The password field requires a minimum of 3 characters.
      await registerPage.register(email, "ab", "Copilot Tester");

      // Assert
      await expect(registerPage.passwordError).toBeVisible();
      await expect(registerPage.passwordError).toHaveText(
        "Password must be at least 3 characters",
      );

      await expect(registerPage.successBanner).not.toBeVisible();
      await expect(page).toHaveURL(REGISTER_URL);
    },
  );
});

test.describe("Documentation page", () => {
  test(
    "loads and displays the documentation content",
    { tag: ["@smoke"] },
    async ({ page }) => {
      // Arrange
      const docsPage = new DocsPage(page);

      // Act
      await docsPage.goto();

      // Assert
      await expect(page).toHaveURL(DOCS_URL);
      await expect(page).toHaveTitle(/Documentation - Rolnopol/);

      await expect(docsPage.container).toBeVisible();
      await expect(docsPage.header).toBeVisible();
      await expect(docsPage.sidebar).toBeVisible();
      await expect(docsPage.nav).toBeVisible();
      await expect(docsPage.content).toBeVisible();
    },
  );
});

test.describe("Swagger page", () => {
  test(
    "loads and displays the API documentation frame",
    { tag: ["@smoke"] },
    async ({ page }) => {
      // Arrange
      const swaggerPage = new SwaggerPage(page);

      // Act
      await swaggerPage.goto();

      // Assert
      await expect(page).toHaveURL(SWAGGER_URL);
      await expect(page).toHaveTitle(/Rolnopol - Swagger/);

      await expect(swaggerPage.frame).toBeVisible();
    },
  );
});
