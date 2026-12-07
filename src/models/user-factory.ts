import type { User } from "./user";

const DEFAULT_USER_EMAIL = "emptyuser@rolnopol.demo.pl";
const DEFAULT_USER_PASSWORD = "demoPass123";

/**
 * Creates user credentials, preferring environment configuration and allowing
 * individual values to be overridden by a test.
 */
export function createUser(overrides: Partial<User> = {}): User {
  return {
    email: overrides.email ?? process.env.USER_EMAIL ?? DEFAULT_USER_EMAIL,
    password:
      overrides.password ?? process.env.USER_PASSWORD ?? DEFAULT_USER_PASSWORD,
  };
}
